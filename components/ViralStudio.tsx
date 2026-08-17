'use client'

import { useState } from 'react'
import { Check, Copy, Flame, RefreshCw, Wand2 } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'
import { Button } from '@/components/ui/button'

type Plan = {
  hook?: string
  captions?: string[]
  hashtags?: string[]
  angle?: string
  schedule?: string[]
}

export function ViralStudio() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)

  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState('')
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [raw, setRaw] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')

  async function generate() {
    if (!topic.trim() || loading) return
    setLoading(true)
    setError('')
    setPlan(null)
    setRaw(null)
    const res = await apiClient.post<{ plan?: Plan; raw?: string }>(
      '/api/viral',
      { topic, platform, lang: locale }
    )
    setLoading(false)
    if (!res.success) {
      setError(res.error ?? t.postFailed)
      return
    }
    if (res.data.plan) setPlan(res.data.plan)
    else if (res.data.raw) setRaw(res.data.raw)
  }

  function copy(text: string, key: string) {
    try {
      navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-yellow-500/15 text-yellow-400">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-gray-200">
            {t.viralStudio}
          </h3>
          <p className="text-xs text-gray-500">{t.viralDesc}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={t.topicPlaceholder}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
        />
        <input
          type="text"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          placeholder={t.platformPlaceholder}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
          dir="ltr"
        />
        <Button
          onClick={generate}
          disabled={loading || !topic.trim()}
          className="w-full bg-yellow-500 text-black hover:bg-yellow-400"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="h-4 w-4" />
          )}
          {loading ? t.generatingViral : t.generateViral}
        </Button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>

      {plan && (
        <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
          <ViralBlock label={t.hook} text={plan.hook ?? ''} onCopy={() => copy(plan.hook ?? '', 'hook')} copied={copied === 'hook'} copyLabel={t.copy} copiedLabel={t.copied} />
          <ViralBlock label={t.angle} text={plan.angle ?? ''} onCopy={() => copy(plan.angle ?? '', 'angle')} copied={copied === 'angle'} copyLabel={t.copy} copiedLabel={t.copied} />
          <ViralList label={t.captions} items={plan.captions ?? []} onCopy={(s, i) => copy(s, `c${i}`)} copiedKey={copied} />
          <ViralList label={t.hashtags} items={plan.hashtags ?? []} onCopy={(s, i) => copy(s, `h${i}`)} copiedKey={copied} />
          <ViralList label={t.schedule} items={plan.schedule ?? []} onCopy={(s, i) => copy(s, `s${i}`)} copiedKey={copied} />
          <button
            onClick={() => {
              setPlan(null)
              setTopic('')
            }}
            className="w-full rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-2 text-sm font-semibold text-yellow-400 transition-colors hover:bg-yellow-500/20"
          >
            {t.tryAgain}
          </button>
        </div>
      )}

      {raw && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="whitespace-pre-wrap text-sm text-gray-300">{raw}</p>
          <button
            onClick={() => setRaw(null)}
            className="mt-3 w-full rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-2 text-sm font-semibold text-yellow-400 hover:bg-yellow-500/20"
          >
            {t.tryAgain}
          </button>
        </div>
      )}
    </section>
  )
}

function ViralBlock({
  label,
  text,
  onCopy,
  copied,
  copyLabel,
  copiedLabel,
}: {
  label: string
  text: string
  onCopy: () => void
  copied: boolean
  copyLabel: string
  copiedLabel: string
}) {
  if (!text) return null
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
        <button
          onClick={onCopy}
          className="flex items-center gap-1 text-xs text-yellow-400/80 hover:text-yellow-400"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <p className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-gray-100">
        {text}
      </p>
    </div>
  )
}

function ViralList({
  label,
  items,
  onCopy,
  copiedKey,
}: {
  label: string
  items: string[]
  onCopy: (s: string, i: number) => void
  copiedKey: string
}) {
  if (!items || items.length === 0) return null
  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-gray-200"
          >
            <span className="leading-relaxed">{it}</span>
            <button
              onClick={() => onCopy(it, i)}
              className="shrink-0 text-xs text-yellow-400/80 hover:text-yellow-400"
              aria-label="copy"
            >
              {copiedKey === `c${i}` || copiedKey === `h${i}` || copiedKey === `s${i}` ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
