import Stripe from 'stripe'

const API_VERSION = '2026-02-25.clover' as const

export type SupportTier = 'contribute' | 'buy' | 'subscribe'
export type SupportCurrency = 'mad' | 'usd' | 'eur'

export type CreateCheckoutParams = {
  tier: SupportTier
  amount: number // main units, e.g. 10
  currency: SupportCurrency
  idempotencyKey: string
  successUrl: string
  cancelUrl: string
}

export type CreateCheckoutResult = {
  url: string
  sessionId: string
}

function getClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    throw new Error('Stripe is not configured: missing STRIPE_SECRET_KEY')
  }
  return new Stripe(secretKey, {
    apiVersion: API_VERSION,
    maxNetworkRetries: 2,
    timeout: 20000,
  })
}

const CURRENCIES: Record<SupportCurrency, string> = {
  mad: 'mad',
  usd: 'usd',
  eur: 'eur',
}

const TIER_LABELS: Record<SupportTier, { ar: string; en: string }> = {
  contribute: { ar: 'مساهمة في دعم Mission 2026', en: 'Contribution to Mission 2026' },
  buy: { ar: 'شراء دعم Mission 2026', en: 'Mission 2026 support purchase' },
  subscribe: { ar: 'اشتراك داعم لـ Mission 2026', en: 'Mission 2026 supporter subscription' },
}

function toMinorUnits(amount: number): number {
  return Math.max(1, Math.round(amount * 100))
}

export async function createCheckout(
  params: CreateCheckoutParams
): Promise<CreateCheckoutResult> {
  const stripe = getClient()
  const { tier, amount, currency, idempotencyKey, successUrl, cancelUrl } = params
  const currencyCode = CURRENCIES[currency] ?? 'usd'
  const lang = params.successUrl.includes('lang=en') ? 'en' : 'ar'
  const label = TIER_LABELS[tier][lang]

  const base: Stripe.Checkout.SessionCreateParams = {
    mode: tier === 'subscribe' ? 'subscription' : 'payment',
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { tier, currency },
  }

  if (tier === 'subscribe') {
    const priceId = process.env.STRIPE_PRICE_SUBSCRIBE
    if (!priceId) {
      throw new Error('Subscription price is not configured: missing STRIPE_PRICE_SUBSCRIBE')
    }
    base.line_items = [{ price: priceId, quantity: 1 }]
  } else {
    base.line_items = [
      {
        quantity: 1,
        price_data: {
          currency: currencyCode,
          unit_amount: toMinorUnits(amount),
          product_data: { name: label },
        },
      },
    ]
  }

  const session = await stripe.checkout.sessions.create(base, {
    idempotencyKey,
  })

  if (!session.url) {
    throw new Error('Stripe returned a session without a checkout URL')
  }

  return { url: session.url, sessionId: session.id }
}
