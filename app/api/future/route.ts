import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'

type Body = {
  kind?: unknown
  topic?: unknown
  lang?: unknown
}

const PROMPTS: Record<string, (arg: { topic: string; lang: string }) => string> = {
  ceo: ({ topic, lang }) => `
أنت "دكي الريس" — الرئيس التنفيذي الآلي لحساب/content. أعطني خطة عمل يومية ذكية (تسويق محتوى) حول: "${topic}".
أعد فقط JSON صارم:
{
  "tasks": [{ "time": "09:00", "title": "مهمة", "detail": "تفصيل" }],
  "note": "نصيحة استراتيجية قصيرة"
}
النصوص ${lang === 'ar' ? 'بالعربية' : 'بالإنجليزية'}. لا شيء خارج JSON.
`,
  trend: ({ topic, lang }) => `
أنت "دكي الريس" — عين المستقبل. توقع متى سيحقق الموضوع "${topic}" ذروة الانتشار.
أعد فقط JSON صارم:
{
  "peakWindow": "الفترة المتوقعة للذروة",
  "daysToPeak": 7,
  "why": "سبب قصير للتوقع",
  "recommendation": "أفضل توقيت للنشر"
}
النصوص ${lang === 'ar' ? 'بالعربية' : 'بالإنجليزية'}. لا شيء خارج JSON.
`,
  prophecy: ({ topic, lang }) => `
أنت "دكي الريس" — نبوءة الضجة. أعطني توقعًا حيًا لدرجة الفايرال للموضوع "${topic}".
أعد فقط JSON صارم:
{
  "score": 87,
  "verdict": "حكم قصير عن الموضوع",
  "prophecy": "نبوءة مؤثرة عن مستقبله"
}
score رقم من 0 إلى 100. النصوص ${lang === 'ar' ? 'بالعربية' : 'بالإنجليزية'}. لا شيء خارج JSON.
`,
  tip: ({ topic, lang }) => `
أنت "دكي الريس" — مستشارك الشخصي. أعطني نصيحة عملية حقيقية ومفيدة حول: "${topic || 'النمو والنجاح'}".
أعد فقط JSON صارم:
{
  "advice": "النصيحة كاملة ومفصلة",
  "action": "خطوة عملية تبدأ بها اليوم"
}
النصوص ${lang === 'ar' ? 'بالعربية' : 'بالإنجليزية'}. لا شيء خارج JSON.
`,
}

export async function POST(request: Request) {
  try {
    const baseUrl = process.env.BTY_LLM_SERVER_BASE_URL
    const apiKey = process.env.BTY_LLM_SERVER_API_KEY
    if (!baseUrl || !apiKey) {
      throw new AppError('LLM gateway is not configured', 500, 'LLM_NOT_CONFIGURED')
    }

    const body = (await request.json().catch(() => null)) as Body | null
    const kind = body?.kind === 'ceo' || body?.kind === 'trend' || body?.kind === 'prophecy' || body?.kind === 'tip'
      ? body.kind
      : 'ceo'
    const topic = typeof body?.topic === 'string' ? body.topic.trim() : ''
    const lang = body?.lang === 'en' ? 'en' : 'ar'

    const prompt = PROMPTS[kind]({ topic, lang })

    const upstream = await fetch(`${baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'x-bty-business': 'ReActUs',
        'x-bty-workspace': 'default',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4.6',
        max_tokens: 1200,
        system: prompt,
        messages: [{ role: 'user', content: 'نفّذ الآن.' }],
      }),
    })

    const data = (await upstream.json().catch(() => ({}))) as {
      content?: { type?: string; text?: string }[]
    }

    const raw = (data.content ?? [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text ?? '')
      .join('\n')
      .trim()

    let parsed: Record<string, unknown> | null = null
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>
      } catch {
        parsed = null
      }
    }

    if (!parsed) {
      throw new AppError('Generation failed: unexpected response', 502, 'BAD_UPSTREAM')
    }

    const payload: ApiSuccess<Record<string, unknown>> = { success: true, data: parsed }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
