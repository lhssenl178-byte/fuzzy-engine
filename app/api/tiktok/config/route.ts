import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'
import { saveConfig } from '@/lib/services/tiktok'

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      clientKey?: unknown
      clientSecret?: unknown
      handle?: unknown
    } | null

    if (
      typeof body?.clientKey !== 'string' ||
      typeof body?.clientSecret !== 'string'
    ) {
      throw new AppError('Client Key and Client Secret are required', 400, 'MISSING')
    }

    const handle =
      typeof body.handle === 'string' && body.handle.trim()
        ? body.handle.trim()
        : undefined

    await saveConfig(body.clientKey.trim(), body.clientSecret.trim(), handle)

    const payload: ApiSuccess<{ configured: boolean }> = {
      success: true,
      data: { configured: true },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
