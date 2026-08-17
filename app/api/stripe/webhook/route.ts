import 'server-only'

import { NextResponse } from 'next/server'
import Stripe from 'stripe'

import { handleApiError } from '@/lib/api-error-response'

function getClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    throw new Error('Stripe is not configured: missing STRIPE_SECRET_KEY')
  }
  return new Stripe(secretKey, {
    apiVersion: '2026-02-25.clover',
    maxNetworkRetries: 2,
    timeout: 20000,
  })
}

export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret) {
      return NextResponse.json(
        { error: 'Stripe webhook secret is not configured' },
        { status: 503 }
      )
    }

    const payload = await request.text()
    const signature = request.headers.get('stripe-signature')
    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    let event: Stripe.Event
    try {
      event = getClient().webhooks.constructEvent(
        payload,
        signature,
        webhookSecret
      )
    } catch {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const tier = session.metadata?.tier ?? 'contribute'
        const currency = session.metadata?.currency ?? 'usd'
        console.log(
          `[stripe] checkout completed event=${event.id} tier=${tier} currency=${currency}`
        )
        break
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        console.log(`[stripe] subscription ${event.type} id=${sub.id} status=${sub.status}`)
        break
      }
      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    return handleApiError(error)
  }
}
