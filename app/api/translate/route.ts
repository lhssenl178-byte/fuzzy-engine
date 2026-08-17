import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'

export type TranslateResult = {
  translated: string
  lines: string[]
  tone?: string
}

const LANG_NAMES: Record<string, string> = {
  ar: 'العربية',
  en: 'الإنجليزية',
  fr: 'الفرنسية',
  es: 'الإسبانية',
  de: 'الألمانية',
  tr: 'التركية',
  hi: 'الهندية',
  ru: 'الروسية',
}

const TRANSLATE_PROMPT = (
  text: string,
  from: string,
  to: string,
  mode: string,
  lang: string
) => `
أنت "دكي الريس" — مترجم محترف للأفلام والمسلسلات. حوّل النص التالي من ${from || 'لغة المصدر'} إلى ${to}.
الوضع: ${mode === 'subtitles' ? 'ترجمة ترجمة نصية (subtitles) — جمل قصيرة ومقروءة تُقرأ بسرعة، مع الحفاظ على المعنى والمشاعر' : 'دبلجة — حوار طبيعي يطابق حركة الشفاه والإيقاع'}.
النص المطلوب ترجمته:
"""
${text}
"""
أعد الناتج فقط بصيغة JSON صارمة بدون أي كلام خارجها:
{
  "translated": "الترجمة كاملة كفقرة واحدة",
  "lines": ["سطر 1", "سطر 2", "سطر 3"],
  "tone": "ملاحظة قصيرة عن نبرة الحوار والترجمة"
}
اجعل الترجمة ${lang === 'ar' ? 'بالعربية الفصحى الواضحة مع لهجة طبيعية خفيفة' : 'طبيعية وسلسة'}. حافظ على الأسماء والعبارات الشهيرة دون ترجمة حرفية خاطئة. لا تخرج عن صيغة JSON.
`

export async function POST(request: Request) {
  try {
    const baseUrl = process.env.BTY_LLM_SERVER_BASE_URL
    const apiKey = process.env.BTY_LLM_SERVER_API_KEY
    if (!baseUrl || !apiKey) {
      throw new AppError('LLM gateway is not configured', 500, 'LLM_NOT_CONFIGURED')
    }

    const body = (await request.json().catch(() => null)) as {
      text?: unknown
      from?: unknown
      to?: unknown
      mode?: unknown
      lang?: unknown
    } | null

    const text = typeof body?.text === 'string' ? body.text.trim() : ''
    if (!text) {
      throw new AppError('text is required', 400, 'EMPTY_TEXT')
    }
    const from =
      typeof body?.from === 'string' && LANG_NAMES[body.from]
        ? LANG_NAMES[body.from]
        : ''
    const to =
      typeof body?.to === 'string' && LANG_NAMES[body.to]
        ? LANG_NAMES[body.to]
        : 'العربية'
    const mode = body?.mode === 'dubbing' ? 'dubbing' : 'subtitles'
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
        system: TRANSLATE_PROMPT(text, from, to, mode, lang),
        messages: [{ role: 'user', content: 'ترجم الآن.' }],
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

    let result: TranslateResult | null = null
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        result = JSON.parse(jsonMatch[0]) as TranslateResult
      } catch {
        result = null
      }
    }

    if (!result) {
      throw new AppError('Translation failed: unexpected response', 502, 'BAD_UPSTREAM')
    }

    const payload: ApiSuccess<TranslateResult> = { success: true, data: result }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
