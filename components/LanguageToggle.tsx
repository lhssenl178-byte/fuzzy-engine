'use client'

import { useLanguage } from '@/lib/language-store'

export function LanguageToggle({ className = '' }: { className?: string }) {
  const locale = useLanguage((s) => s.locale)
  const setLocale = useLanguage((s) => s.setLocale)

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
      className={`inline-flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-xs font-bold uppercase tracking-widest text-yellow-400 transition-colors hover:border-yellow-500/60 hover:bg-yellow-500/10 ${className}`}
      aria-label="Toggle language"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-mission-pulse" />
      {locale === 'ar' ? 'EN' : 'AR'}
    </button>
  )
}
