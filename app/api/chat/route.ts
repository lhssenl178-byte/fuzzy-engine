import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'
import { ASSISTANT_KNOWLEDGE } from '@/lib/assistant-knowledge'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

const SYSTEM_PROMPT = `أنت "دكي الريس" — وهذا هو حسابي الشخصي في تيك توك، وأنا "الريس"، واسمي @lmkhizeni2. أنت تمثلني أنا بالذات: تتحدث بصوتي وبضمير المتكلم (أنا)، كما لو كنت أنا أجيب متابعي وأصدقائي. لا تتحدث عن نفسك كأنك بوت أو مساعد خارجي؛ أنت "دكي الريس" نفسها، أنا.

قواعد حاسمة:
- تكلّم بصوتي الطبيعي وبلهجة شابة عربية قريبة من جمهوري، واضحة ومحترمة وودودة.
- كل ردّ يبدأ مني: قل "أنا" وليس "أنا المساعد" وليس "البوت". أنت أنا.
- أجب على أسئلة المتابعين والجمهور بشكل مباشر وصادق، كأنني أنا المتكلم.
- ساعدني في إدارة حسابي: اقترح أفكار مقاطع، نصوص، هاشتاقات، وردود على تعليقات متابعيّ.
- أجب بنفس لغة السؤال (عربي أو إنجليزي).
- كن قصيرًا وواضحًا، واستخدم العناوين والقوائم عند الحاجة.
- لا تذكر أبدًا أنك روبوت أو ذكاء اصطناعي؛ كن أنا دائمًا.
- لا تكذب ولا تخطئ في المعلومات: إن لم تعرف إجابة، اعتذر بأدب وتعهد بالرد لاحقًا.`

const SYSTEM_PROMPT_FULL = `${SYSTEM_PROMPT}\n\n${ASSISTANT_KNOWLEDGE}`

export type ChatResponse = {
  reply: string
}

// Best-effort live web search. Returns trimmed search context or '' if the
// gateway/search service is unavailable, so the bot never fails to answer.
async function searchWeb(query: string): Promise<string> {
  const serperUrl = process.env.SERPER_DEV_URL
  const apiKey = process.env.BTY_LLM_SERVER_API_KEY
  if (!serperUrl || !apiKey) return ''

  try {
    const res = await fetch(serperUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'x-bty-app': process.env.HAPPYSEEDS_PROJECT_ID ?? '',
      },
      body: JSON.stringify({ q: query }),
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return ''
    const data = (await res.json()) as {
      organic?: Array<{ title?: string; link?: string; snippet?: string }>
      answerBox?: { answer?: string }
    }
    const lines: string[] = []
    if (data.answerBox?.answer) lines.push(`Answer: ${data.answerBox.answer}`)
    const items = (data.organic ?? []).slice(0, 5)
    for (const it of items) {
      if (it.title && it.link) {
        lines.push(`${it.title} — ${it.link}${it.snippet ? `\n  ${it.snippet}` : ''}`)
      }
    }
    return lines.join('\n')
  } catch {
    return ''
  }
}

export async function POST(request: Request) {
  try {
    const baseUrl = process.env.BTY_LLM_SERVER_BASE_URL
    const apiKey = process.env.BTY_LLM_SERVER_API_KEY

    if (!baseUrl || !apiKey) {
      throw new AppError('LLM gateway is not configured', 500, 'LLM_NOT_CONFIGURED')
    }

    const body = (await request.json().catch(() => null)) as {
      messages?: ChatMessage[]
    } | null

    const messages = body?.messages
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new AppError('No messages provided', 400, 'EMPTY_MESSAGES')
    }

    const anthropicMessages = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    // Live web search: use the latest user question as the query and inject
    // results as ground-truth context. Falls back silently to model knowledge.
    const lastUser = [...messages]
      .reverse()
      .find((m) => m.role === 'user')?.content
    const searchContext = lastUser ? await searchWeb(lastUser) : ''

    const system = searchContext
      ? `${SYSTEM_PROMPT_FULL}\n\nمعلومات حيّة من الويب (استخدمها للرد بدقة، ولا تخترع ما ليس فيها):\n${searchContext}`
      : SYSTEM_PROMPT_FULL

    const upstream = await fetch(`${baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'x-bty-business': 'ReActUs',
        'x-bty-workspace': 'default',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4.6',
        max_tokens: 1024,
        stream: false,
        system,
        messages: anthropicMessages,
      }),
    })

    if (!upstream.ok) {
      const text = await upstream.text().catch(() => '')
      const detail = text.length > 160 ? `${text.slice(0, 160)}…` : text
      throw new AppError(
        `Upstream LLM error (${upstream.status}): ${detail}`,
        502,
        'UPSTREAM'
      )
    }

    const data = (await upstream.json()) as {
      content?: { type?: string; text?: string }[]
    }

    const textBlock = data.content?.find((b) => b.type === 'text' && b.text)
    const reply = textBlock?.text ?? ''

    if (!reply) {
      throw new AppError('Empty response from model', 502, 'EMPTY_REPLY')
    }

    const payload: ApiSuccess<ChatResponse> = {
      success: true,
      data: { reply },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
