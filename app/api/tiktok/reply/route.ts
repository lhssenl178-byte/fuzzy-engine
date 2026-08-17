import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'
import { replyToComment } from '@/lib/services/tiktok'

export type TikTokReplyResponse = {
  replied: boolean
  commentId: string
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      commentId?: unknown
      text?: unknown
    } | null

    if (typeof body?.commentId !== 'string' || typeof body?.text !== 'string') {
      throw new AppError('commentId and text are required', 400, 'MISSING')
    }

    const result = await replyToComment(body.commentId.trim(), body.text.trim())

    const payload: ApiSuccess<TikTokReplyResponse> = {
      success: true,
      data: { replied: true, commentId: result.commentId },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
