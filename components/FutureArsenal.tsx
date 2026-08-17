'use client'

import { useEffect, useState } from 'react'
import {
  Brain,
  Check,
  Eye,
  Gauge,
  Lightbulb,
  Plus,
  RefreshCw,
  Rocket,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'

const MEMORY_KEY = 'mission-memory'

export function FutureArsenal() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [topic, setTopic] = useState('')

  const [memory, setMemory] = useState<string[]>([])
  const [memoryInput, setMemoryInput] = useState('')
  const [plan, setPlan] = useState<{ tasks?: { time: string; title: string; detail: string }[]; note?: string } | null>(null)
  const [trend, setTrend] = useState<{ peakWindow?: string; daysToPeak?: number; why?: string; recommendation?: string } | null>(null)
  const [prophecy, setProphecy] = useState<{ score?: number; verdict?: string; prophecy?: string } | null>(null)
  const [tip, setTip] = useState<{ advice?: string; action?: string } | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MEMORY_KEY)
      if (raw) setMemory(JSON.parse(raw) as string[])
    } catch {
      /* ignore */
    }
  }, [])

  function saveMemory() {
    const val = memoryInput.trim()
    if (!val) return
    const next = [...memory, val]
    setMemory(next)
    setMemoryInput('')
    try {
      window.localStorage.setItem(MEMORY_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }

  function removeMemory(i: number) {
    const next = memory.filter((_, idx) => idx !== i)
    setMemory(next)
    try {
      window.localStorage.setItem(MEMORY_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }

  async function run(kind: 'ceo' | 'trend' | 'prophecy' | 'tip') {
    if (loading || !topic.trim()) return
    setLoading(kind)
    setError('')
    setPlan(null)
    setTrend(null)
    setProphecy(null)
    setTip(null)
    const res = await apiClient.post<Record<string, unknown>>(
      '/api/future',
      { kind, topic: topic.trim(), lang: locale }
    )
    setLoading(null)
    if (!res.success) {
      setError(res.error ?? t.postFailed)
      return
    }
    if (kind === 'ceo') setPlan(res.data as typeof plan)
    if (kind === 'trend') setTrend(res.data as typeof trend)
    if (kind === 'prophecy') setProphecy(res.data as typeof prophecy)
    if (kind === 'tip') setTip(res.data as typeof tip)
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-1 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
          <Rocket className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">{t.arsenal}</h3>
          <p className="text-xs text-gray-500">{t.arsenalDesc}</p>
        </div>
      </div>

      <div className="mb-4 flex items-end justify-center py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-red-500/70 animate-mission-pulse">
          ★ {t.oneOfAKind} ★
        </span>
      </div>

      <input
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder={t.arsenalTopic}
        className="mb-4 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-red-500/60 focus:outline-none"
      />

      <div className="space-y-3">
        {/* Daily Tip */}
        <ArsenalCard icon={Lightbulb} title={t.tips} tone="yellow">
          <p className="mb-2 text-xs text-gray-500">{t.tipsDesc}</p>
          <RunBtn label={t.tipsBtn} loading={loading === 'tip'} loadingText={t.working} onClick={() => run('tip')} />
          {tip && (
            <div className="mt-3 space-y-1.5">
              {tip.advice && <p className="rounded-lg bg-yellow-500/10 px-2.5 py-1.5 text-xs leading-relaxed text-yellow-100">💡 {tip.advice}</p>}
              {tip.action && <p className="rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-gray-300">🎯 {tip.action}</p>}
            </div>
          )}
        </ArsenalCard>

        {/* Second Brain */}
        <ArsenalCard icon={Brain} title={t.brain} tone="purple">
          <p className="mb-2 text-xs text-gray-500">{t.brainDesc}</p>
          <div className="flex gap-2">
            <input
              value={memoryInput}
              onChange={(e) => setMemoryInput(e.target.value)}
              placeholder={t.memoryPlaceholder}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-purple-500/60 focus:outline-none"
            />
            <button
              onClick={saveMemory}
              className="flex items-center gap-1 rounded-lg bg-purple-500 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-400"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          {memory.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {memory.map((m, i) => (
                <li key={i} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-gray-300">
                  <span className="leading-relaxed">{m}</span>
                  <button onClick={() => removeMemory(i)} className="shrink-0 text-gray-500 hover:text-red-400" aria-label="delete">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ArsenalCard>

        {/* AI CEO */}
        <ArsenalCard icon={Sparkles} title={t.ceo} tone="yellow">
          <p className="mb-2 text-xs text-gray-500">{t.ceoDesc}</p>
          <RunBtn label={t.ceoBtn} loading={loading === 'ceo'} loadingText={t.working} onClick={() => run('ceo')} />
          {plan && (
            <div className="mt-3 space-y-1.5">
              {plan.tasks?.map((task, i) => (
                <div key={i} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs">
                  <span className="font-mono font-bold text-yellow-400" translate="no">{task.time}</span>
                  <p className="mt-0.5 font-semibold text-gray-200">{task.title}</p>
                  {task.detail && <p className="text-gray-500">{task.detail}</p>}
                </div>
              ))}
              {plan.note && <p className="rounded-lg bg-yellow-500/10 px-2.5 py-1.5 text-xs text-yellow-200">💡 {plan.note}</p>}
            </div>
          )}
        </ArsenalCard>

        {/* Eye of the Future */}
        <ArsenalCard icon={Eye} title={t.eye} tone="cyan">
          <p className="mb-2 text-xs text-gray-500">{t.eyeDesc}</p>
          <RunBtn label={t.eyeBtn} loading={loading === 'trend'} loadingText={t.working} onClick={() => run('trend')} />
          {trend && (
            <div className="mt-3 space-y-1.5 text-xs">
              <p className="rounded-lg bg-white/5 px-2.5 py-1.5 text-gray-300">
                <span className="font-semibold text-cyan-300">{t.peak}</span> {trend.peakWindow}
              </p>
              {trend.daysToPeak !== undefined && (
                <p className="rounded-lg bg-white/5 px-2.5 py-1.5 text-gray-300">
                  <span className="font-semibold text-cyan-300">{t.daysToPeak}</span> <span translate="no">{trend.daysToPeak}</span>
                </p>
              )}
              {trend.why && <p className="rounded-lg bg-white/5 px-2.5 py-1.5 text-gray-400">{trend.why}</p>}
              {trend.recommendation && <p className="rounded-lg bg-cyan-500/10 px-2.5 py-1.5 text-cyan-200">🎯 {trend.recommendation}</p>}
            </div>
          )}
        </ArsenalCard>

        {/* Buzz Prophecy */}
        <ArsenalCard icon={Gauge} title={t.prophecy} tone="red">
          <p className="mb-2 text-xs text-gray-500">{t.prophecyDesc}</p>
          <RunBtn label={t.prophecyBtn} loading={loading === 'prophecy'} loadingText={t.working} onClick={() => run('prophecy')} />
          {prophecy && (
            <div className="mt-3 space-y-2">
              <ScoreMeter score={prophecy.score ?? 0} />
              {prophecy.verdict && <p className="text-xs text-gray-300">{prophecy.verdict}</p>}
              {prophecy.prophecy && (
                <p className="rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs italic text-red-200">🔮 {prophecy.prophecy}</p>
              )}
            </div>
          )}
        </ArsenalCard>
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
    </section>
  )
}

function RunBtn({
  label,
  loading,
  loadingText,
  onClick,
}: {
  label: string
  loading: boolean
  loadingText: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-200 transition-colors hover:bg-white/10 disabled:opacity-60"
    >
      {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
      {loading ? loadingText : label}
    </button>
  )
}

function ArsenalCard({
  icon: Icon,
  title,
  tone,
  children,
}: {
  icon: typeof Brain
  title: string
  tone: 'purple' | 'yellow' | 'cyan' | 'red'
  children: React.ReactNode
}) {
  const toneMap: Record<string, string> = {
    purple: 'bg-purple-500/15 text-purple-300',
    yellow: 'bg-yellow-500/15 text-yellow-400',
    cyan: 'bg-cyan-500/15 text-cyan-300',
    red: 'bg-red-500/15 text-red-400',
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
      <div className="mb-2 flex items-center gap-2">
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${toneMap[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
        <h4 className="text-sm font-bold text-gray-200">{title}</h4>
      </div>
      {children}
    </div>
  )
}

function ScoreMeter({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score))
  const color = clamped >= 70 ? 'bg-red-400' : clamped >= 40 ? 'bg-yellow-400' : 'bg-gray-400'
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 text-gray-400">
          <Check className="h-3 w-3" />
          {clamped}%
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${color} transition-all duration-1000`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
