import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'

export type ViralPlan = {
  hook: string
  captions: string[]
  hashtags: string[]
  angle: string
  schedule: string[]
}

type ViralResult = {
  plan?: ViralPlan
  raw?: string
}

const VIRAL_PROMPT = (topic: string, platform: string, lang: string) => `
أنت "دكي الريس" — خبير الفايرال وصانع الضجة. المطلوب إنتاج خطة انتشار كاملة حول الموضوع: "${topic}" لمنصة: ${platform || 'عامة'}.
اكتب الناتج فقط بصيغة JSON صارمة بدون أي كلام خارجها وبدون فواصل JSON خاطئة:
{
  "hook": "سطر افتتاحي صادم/مثير يجذب في أول 3 ثوانٍ",
  "captions": ["كبشن 1", "كبشن 2", "كبشن 3"],
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "angle": "الزاوية أو القصة التي تخلي الناس يتكلمون وتتفاعل",
  "schedule": ["خطوة إطلاق 1", "خطوة إطلاق 2", "خطوة إطلاق 3"]
}
اجعل النصوص ${lang === 'ar' ? 'بالعربية بلهجة شابة طبيعية' : 'بالإنجليزية الطبيعية'}. كن مبدعًا وواقعيًا. لا تخرج عن صيغة JSON.
`

export async function POST(request: Request) {
  try {
    const baseUrl = process.env.BTY_LLM_SERVER_BASE_URL
    const apiKey = process.env.BTY_LLM_SERVER_API_KEY
    if (!baseUrl || !apiKey) {
      throw new AppError('LLM gateway is not configured', 500, 'LLM_NOT_CONFIGURED')
    }

    const body = (await request.json().catch(() => null)) as {
      topic?: unknown
      platform?: unknown
      lang?: unknown
    } | null

    const topic = typeof body?.topic === 'string' ? body.topic.trim() : ''
    if (!topic) {
      throw new AppError('topic is required', 400, 'EMPTY_TOPIC')
    }
    const platform = typeof body?.platform === 'string' ? body.platform : ''
    const lang = body?.lang === 'en' ? 'en' : 'ar'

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
        max_tokens: 1500,
        system: VIRAL_PROMPT(topic, platform, lang),
        messages: [{ role: 'user', content: 'ولّد خطة الفايرال الآن.' }],
      }),
    })

    const data = (await upstream.json().catch(() => ({}))) as {
      content?: { type?: string; text?: string }[]
    }

    const text = (data.content ?? [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text ?? '')
      .join('\n')
      .trim()

    let plan: ViralPlan | null = null
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        plan = JSON.parse(jsonMatch[0]) as ViralPlan
      } catch {
        plan = null
      }
    }

    if (!plan) {
      const payload: ApiSuccess<ViralResult> = {
        success: true,
        data: { raw: text },
      }
      return NextResponse.json(payload, { status: 200 })
    }

    const payload: ApiSuccess<ViralResult> = { success: true, data: { plan } }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
