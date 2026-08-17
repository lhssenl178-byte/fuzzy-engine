'use client'

import { useMemo, useState } from 'react'
import { CheckCircle2, FileWarning, Flame, ShieldAlert, Trash2, UserX } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { Button } from '@/components/ui/button'

const CATEGORIES_AR = [
  'قرصنة محتوى (بث غير قانوني)',
  'احتيال / نصب',
  'تهديد أو ابتزاز',
  'كراهية / عنف',
  'ترويج مخدرات',
  'إساءة للأطفال',
  'شيء آخر',
]

const CATEGORIES_EN = [
  'Content piracy (illegal stream)',
  'Fraud / scam',
  'Threat / blackmail',
  'Hate / violence',
  'Drug promotion',
  'Child abuse',
  'Other',
]

const REPORTS_KEY = 'mission-reports'

type Report = {
  id: string
  category: string
  link: string
  details: string
  time: number
}

function caseId() {
  return 'M26-' + Math.random().toString(36).slice(2, 7).toUpperCase()
}

export function ReportPolice() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const categories = locale === 'ar' ? CATEGORIES_AR : CATEGORIES_EN

  const [category, setCategory] = useState('')
  const [link, setLink] = useState('')
  const [details, setDetails] = useState('')
  const [sent, setSent] = useState(false)
  const [activeId, setActiveId] = useState('')
  const [reports, setReports] = useState<Report[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(REPORTS_KEY)
      return raw ? (JSON.parse(raw) as Report[]) : []
    } catch {
      return []
    }
  })

  function persist(list: Report[]) {
    setReports(list)
    try {
      window.localStorage.setItem(REPORTS_KEY, JSON.stringify(list))
    } catch {
      /* ignore */
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!category) return
    const r: Report = {
      id: caseId(),
      category,
      link: link.trim(),
      details: details.trim(),
      time: Date.now(),
    }
    persist([r, ...reports])
    setActiveId(r.id)
    setSent(true)
    setTimeout(() => setSent(false), 4000)
    setCategory('')
    setLink('')
    setDetails('')
  }

  function remove(id: string) {
    persist(reports.filter((r) => r.id !== id))
  }

  const counts = useMemo(() => reports.length, [reports])

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-red-600/15 text-red-400">
            <ShieldAlert className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-600 animate-mission-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">{t.reportPolice}</h3>
            <p className="flex items-center gap-1 text-xs text-gray-500">
              <Flame className="h-3 w-3 text-red-400" />
              {t.reportDesc}
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-red-600/15 px-2.5 py-1 text-xs font-bold text-red-400">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-mission-pulse" />
          {t.reportUrgent}
        </span>
      </div>

      <p className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2 text-[11px] leading-relaxed text-gray-400">
        {t.reportPolicyNote}
      </p>

      {/* Form */}
      <form onSubmit={submit} className="mb-4 space-y-2.5">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-gray-400">{t.reportCategory}</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-gray-200 outline-none focus:border-red-500/50"
          >
            <option value="" className="bg-[#121317]">
              {t.reportCategoryPlaceholder}
            </option>
            {categories.map((c) => (
              <option key={c} value={c} className="bg-[#121317]">
                {c}
              </option>
            ))}
          </select>
        </div>

        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder={t.reportLinkPlaceholder}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-red-500/50"
        />

        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={t.reportDetailsPlaceholder}
          rows={3}
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-red-500/50"
        />

        <Button
          type="submit"
          disabled={!category}
          className="w-full bg-red-600 text-white hover:bg-red-500 disabled:opacity-50"
        >
          <FileWarning className="h-4 w-4" />
          {t.reportSubmit}
        </Button>
      </form>

      {sent && (
        <div className="mb-4 rounded-xl border border-green-500/30 bg-green-500/10 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-green-400">
            <CheckCircle2 className="h-4 w-4" />
            {t.reportSent}
          </p>
          <p className="mt-1 text-[11px] text-gray-400">{t.reportSentDesc}</p>
          <p className="mt-1 text-[11px] font-semibold text-gray-300">
            {t.caseId}: <span className="text-yellow-400" translate="no">{activeId}</span>
          </p>
        </div>
      )}

      {/* Log */}
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
          <FileWarning className="h-3 w-3 text-red-400" />
          {t.reportLog}
        </p>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-bold text-gray-500" translate="no">
          {counts}
        </span>
      </div>

      {reports.length === 0 ? (
        <p className="mt-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-gray-500">
          {t.reportEmpty}
        </p>
      ) : (
        <div className="mt-2 space-y-2">
          {reports.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-red-400">
                  <UserX className="h-3.5 w-3.5" />
                  {r.category}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-mono text-yellow-400" translate="no">
                    {r.id}
                  </span>
                  <button
                    onClick={() => remove(r.id)}
                    aria-label={t.deleteMatch}
                    className="rounded-lg bg-red-500/10 p-1 text-red-400 transition hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              {r.link && (
                <p className="mt-1 truncate text-[10px] text-gray-500" translate="no">{r.link}</p>
              )}
              {r.details && (
                <p className="mt-1 text-[11px] leading-relaxed text-gray-300">{r.details}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
