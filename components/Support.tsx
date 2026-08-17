'use client'

import { useState } from 'react'
import { CreditCard, HeartHandshake, Loader2, ShoppingBag, Star } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'

type Tier = 'contribute' | 'buy' | 'subscribe'
type Currency = 'mad' | 'usd' | 'eur'

export function Support() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [currency, setCurrency] = useState<Currency>('mad')
  const [loading, setLoading] = useState<Tier | null>(null)
  const [error, setError] = useState('')

  const tiers: {
    key: Tier
    icon: typeof Star
    amount: number
    title: string
    desc: string
  }[] = [
    { key: 'contribute', icon: HeartHandshake, amount: 10, title: t.supportContribute, desc: t.supportContributeDesc },
    { key: 'buy', icon: ShoppingBag, amount: 25, title: t.supportBuy, desc: t.supportBuyDesc },
    { key: 'subscribe', icon: Star, amount: 5, title: t.supportSubscribe, desc: t.supportSubscribeDesc },
  ]

  async function pay(tier: Tier, amount: number) {
    if (loading) return
    setLoading(tier)
    setError('')
    const res = await apiClient.post<{ url: string }>(
      '/api/checkout',
      { tier, amount, currency, lang: locale }
    )
    setLoading(null)
    if (!res.success || !res.data.url) {
      setError(res.error ?? t.postFailed)
      return
    }
    window.location.href = res.data.url
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">{t.support}</h3>
          <p className="text-xs text-gray-500">{t.supportDesc}</p>
        </div>
      </div>

      {/* Currency */}
      <div className="mb-4 flex items-center gap-2">
        <span className="text-xs text-gray-500">{t.currency}</span>
        <div className="flex overflow-hidden rounded-lg border border-white/10">
          {(['mad', 'usd', 'eur'] as Currency[]).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
                currency === c ? 'bg-emerald-500 text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {tiers.map((tier) => (
          <button
            key={tier.key}
            onClick={() => pay(tier.key, tier.amount)}
            disabled={loading !== null}
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-left transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/5 disabled:opacity-60"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <tier.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-gray-100">{tier.title}</p>
                <p className="text-xs text-gray-500">{tier.desc}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="text-base font-black text-emerald-400" translate="no">
                {tier.amount}
              </span>
              <span className="text-xs font-bold uppercase text-gray-500" translate="no">{currency}</span>
              {loading === tier.key && <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />}
            </div>
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
      <p className="mt-4 text-[11px] leading-relaxed text-gray-600">{t.supportNote}</p>
    </section>
  )
}
