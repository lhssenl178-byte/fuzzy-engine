import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'
import { publishVideo } from '@/lib/services/tiktok'

export type TikTokPublishResponse = {
  published: boolean
  publishId: string
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      title?: unknown
      videoUrl?: unknown
    } | null

    if (typeof body?.title !== 'string' || typeof body?.videoUrl !== 'string') {
      throw new AppError('title and videoUrl are required', 400, 'MISSING')
    }
    if (!/^https?:\/\//i.test(body.videoUrl)) {
      throw new AppError('videoUrl must be an absolute URL', 400, 'BAD_URL')
    }

    const result = await publishVideo(body.title.trim(), body.videoUrl.trim())

    const payload: ApiSuccess<TikTokPublishResponse> = {
      success: true,
      data: result,
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
