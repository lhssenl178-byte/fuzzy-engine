import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'
import {
  createCheckout,
  type SupportCurrency,
} from '@/lib/stripe'

export type CheckoutResponse = {
  url: string
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      tier?: unknown
      amount?: unknown
      currency?: unknown
      lang?: unknown
    } | null

    const tier = body?.tier
    const amount = body?.amount
    const currency = body?.currency
    if (
      tier !== 'contribute' &&
      tier !== 'buy' &&
      tier !== 'subscribe'
    ) {
      throw new AppError('Invalid tier', 400, 'INVALID_TIER')
    }
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      throw new AppError('Invalid amount', 400, 'INVALID_AMOUNT')
    }
    const cur: SupportCurrency =
      currency === 'mad' || currency === 'usd' || currency === 'eur'
        ? currency
        : 'usd'
    const lang = body?.lang === 'en' ? 'en' : 'ar'

    const baseUrl = process.env.APP_URL || 'http://localhost:13000'
    const successUrl = `${baseUrl}/command-center?paid=1&lang=${lang}`
    const cancelUrl = `${baseUrl}/command-center?canceled=1&lang=${lang}`

    const result = await createCheckout({
      tier,
      amount,
      currency: cur,
      idempotencyKey: crypto.randomUUID(),
      successUrl,
      cancelUrl,
    })

    const payload: ApiSuccess<CheckoutResponse> = {
      success: true,
      data: { url: result.url },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
