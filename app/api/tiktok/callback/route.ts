import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'
import { exchangeCode } from '@/lib/services/tiktok'

export type TikTokCallbackResponse = {
  connected: boolean
  openId: string | null
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const code = url.searchParams.get('code')
    const error = url.searchParams.get('error')
    const errorDescription = url.searchParams.get('error_description')

    if (error || !code) {
      throw new AppError(
        errorDescription ?? error ?? 'Authorization was declined',
        401,
        'OAUTH_DECLINED'
      )
    }

    const result = await exchangeCode(code)

    const payload: ApiSuccess<TikTokCallbackResponse> = {
      success: true,
      data: { connected: true, openId: result.openId },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
