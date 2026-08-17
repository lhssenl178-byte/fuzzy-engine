'use client'

import { useState } from 'react'
import { Check, Copy, Mail, Send, Sparkles } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { Button } from '@/components/ui/button'

const CONTACT_EMAIL = 'Lhssenl178@gmail.com'
const CONTACT_HANDLE = '@lmkhizeni2'

export function ContactMe() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [copied, setCopied] = useState(false)

  function copy() {
    try {
      navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-yellow-500/10 to-transparent p-5 backdrop-blur-xl">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-yellow-500/15 text-yellow-400">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">
            {t.contactTitle}
          </h3>
          <p className="text-xs text-gray-500">
            {t.contactHandle} <span className="text-yellow-400" translate="no">{CONTACT_HANDLE}</span>
          </p>
        </div>
      </div>

      <p className="mb-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs leading-relaxed text-gray-400">
        {t.contactInvite}
      </p>

      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5" dir="ltr">
        <Mail className="h-4 w-4 shrink-0 text-yellow-400" />
        <span className="flex-1 truncate text-sm text-white" translate="no">
          {CONTACT_EMAIL}
        </span>
        <button
          onClick={copy}
          className="flex shrink-0 items-center gap-1 text-xs text-yellow-400/80 transition-colors hover:text-yellow-400"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? t.copied : t.copy}
        </button>
      </div>

      <Button
        asChild
        className="mt-3 w-full bg-yellow-500 text-black hover:bg-yellow-400"
      >
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.mailSubject)}`}>
          <Send className="h-4 w-4" />
          {t.contactBtn}
        </a>
      </Button>
    </section>
  )
}
