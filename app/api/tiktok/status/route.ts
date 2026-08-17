import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { handleApiError } from '@/lib/api-error-response'
import { getAuthUrl, getStatus } from '@/lib/services/tiktok'

export type TikTokStatusResponse = {
  configured: boolean
  connected: boolean
  authUrl: string | null
  handle: string | null
}

export async function GET() {
  try {
    const status = await getStatus()
    let authUrl: string | null = null
    if (status.configured) {
      authUrl = await getAuthUrl()
    }

    const payload: ApiSuccess<TikTokStatusResponse> = {
      success: true,
      data: { ...status, authUrl },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
