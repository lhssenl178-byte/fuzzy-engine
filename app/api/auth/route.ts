import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'

const MISSION_ACCESS_CODE = 'MISSION_ACCOMPLISHED_2026'
const ALLOWED_PHONE = '0754-225365'

export type MissionAuthResponse = {
  granted: boolean
  clearance: 'ALPHA'
}

function normalizePhone(value: string): string {
  return value.replace(/[\s\-().]/g, '').replace(/^0/, '')
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      code?: unknown
      phone?: unknown
    } | null

    const code = body?.code
    const phone = body?.phone
    if (typeof code !== 'string' || code.trim().length === 0) {
      throw new AppError('Access code is required', 400, 'MISSING_CODE')
    }
    if (typeof phone !== 'string' || phone.trim().length === 0) {
      throw new AppError('Verified phone is required', 400, 'MISSING_PHONE')
    }

    const codeOk = code.trim().toUpperCase() === MISSION_ACCESS_CODE
    const phoneOk = normalizePhone(phone) === normalizePhone(ALLOWED_PHONE)

    if (!codeOk || !phoneOk) {
      throw new AppError('Access denied: invalid credentials', 401, 'INVALID_CODE')
    }

    const payload: ApiSuccess<MissionAuthResponse> = {
      success: true,
      data: { granted: true, clearance: 'ALPHA' },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
