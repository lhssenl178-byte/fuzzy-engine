'use client'

import { useState } from 'react'
import { Check, Clapperboard, Copy, Languages, RefreshCw, Wand2 } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'
import { Button } from '@/components/ui/button'

type Result = {
  translated?: string
  lines?: string[]
  tone?: string
}

const LANGS: Record<string, string> = {
  ar: 'العربية',
  en: 'English',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
  tr: 'Türkçe',
  hi: 'हिन्दी',
  ru: 'Русский',
}

export function MediaTranslator() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)

  const [text, setText] = useState('')
  const [from, setFrom] = useState('en')
  const [to, setTo] = useState('ar')
  const [mode, setMode] = useState<'subtitles' | 'dubbing'>('subtitles')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')

  async function translate() {
    if (!text.trim() || loading) return
    setLoading(true)
    setError('')
    setResult(null)
    const res = await apiClient.post<Result>(
      '/api/translate',
      { text, from, to, mode, lang: locale }
    )
    setLoading(false)
    if (!res.success) {
      setError(res.error ?? t.postFailed)
      return
    }
    setResult(res.data)
  }

  function copy(value: string, key: string) {
    try {
      navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
          <Clapperboard className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">
            {t.mediaTranslator}
          </h3>
          <p className="text-xs text-gray-500">{t.mediaDesc}</p>
        </div>
      </div>

      {/* Language pickers */}
      <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-purple-500/60 focus:outline-none"
        >
          {Object.entries(LANGS).map(([k, v]) => (
            <option key={k} value={k} className="bg-black">
              {v}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            setFrom(to)
            setTo(from)
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-300 transition-colors hover:text-purple-300"
          aria-label="swap"
        >
          <Languages className="h-4 w-4" />
        </button>
        <select
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-purple-500/60 focus:outline-none"
        >
          {Object.entries(LANGS).map(([k, v]) => (
            <option key={k} value={k} className="bg-black">
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* Mode toggle */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => setMode('subtitles')}
          className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
            mode === 'subtitles'
              ? 'border-purple-500/60 bg-purple-500/15 text-purple-200'
              : 'border-white/10 bg-white/5 text-gray-400'
          }`}
        >
          {t.modeSubtitles}
        </button>
        <button
          onClick={() => setMode('dubbing')}
          className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
            mode === 'dubbing'
              ? 'border-purple-500/60 bg-purple-500/15 text-purple-200'
              : 'border-white/10 bg-white/5 text-gray-400'
          }`}
        >
          {t.modeDubbing}
        </button>
      </div>

      <div className="space-y-2.5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.textPlaceholder}
          rows={5}
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-purple-500/60 focus:outline-none"
        />
        <Button
          onClick={translate}
          disabled={loading || !text.trim()}
          className="w-full bg-purple-500 text-white hover:bg-purple-400"
        >
          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          {loading ? t.translating : t.translateBtn}
        </Button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>

      {result && (
        <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
          {result.tone && (
            <p className="rounded-xl border border-purple-500/20 bg-purple-500/10 px-3.5 py-2 text-xs text-purple-200">
              🎙 {result.tone}
            </p>
          )}
          {result.translated && (
            <TranslatedBlock
              label={t.fullText}
              value={result.translated}
              onCopy={() => copy(result.translated ?? '', 'full')}
              copied={copied === 'full'}
              copyLabel={t.copy}
              copiedLabel={t.copied}
            />
          )}
          {result.lines && result.lines.length > 0 && (
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                {t.lines}
              </span>
              <ul className="space-y-1.5">
                {result.lines.map((line, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-gray-200"
                  >
                    <span className="leading-relaxed">{line}</span>
                    <button
                      onClick={() => copy(line, `l${i}`)}
                      className="shrink-0 text-xs text-purple-300/80 hover:text-purple-300"
                      aria-label="copy"
                    >
                      {copied === `l${i}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            onClick={() => {
              setResult(null)
              setText('')
            }}
            className="w-full rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-300 transition-colors hover:bg-purple-500/20"
          >
            {t.tryAgain}
          </button>
        </div>
      )}
    </section>
  )
}

function TranslatedBlock({
  label,
  value,
  onCopy,
  copied,
  copyLabel,
  copiedLabel,
}: {
  label: string
  value: string
  onCopy: () => void
  copied: boolean
  copyLabel: string
  copiedLabel: string
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
        <button
          onClick={onCopy}
          className="flex items-center gap-1 text-xs text-purple-300/80 hover:text-purple-300"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <p className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-gray-100">
        {value}
      </p>
    </div>
  )
}
