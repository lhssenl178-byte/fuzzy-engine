'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Eye, EyeOff, Lock, Phone, User } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LanguageToggle } from '@/components/LanguageToggle'

const AUTH_KEY = 'mission-auth'

export default function MissionAccessPage() {
  const router = useRouter()
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!code.trim()) {
      toast.error(t.accessCode)
      return
    }
    if (!phone.trim()) {
      toast.error(t.phoneRequired)
      return
    }
    setLoading(true)
    const res = await apiClient.post<{ granted: boolean }>('/api/auth', {
      code: code.trim(),
      phone: phone.trim(),
    })
    setLoading(false)

    if (res.success && res.data.granted) {
      try {
        window.sessionStorage.setItem(AUTH_KEY, 'granted')
      } catch {
        /* ignore */
      }
      toast.success(t.accessGranted)
      router.push('/command-center')
    } else {
      toast.error(t.accessDenied)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 mission-radial mission-grid">
      <div className="pointer-events-none absolute inset-0 mission-scanlines" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-yellow-400 animate-mission-pulse" />
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-yellow-400">
              {t.commandCenter}
            </span>
          </div>
          <LanguageToggle />
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[2.5rem] border border-white/10 bg-[#16161a]/80 p-8 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-1 flex items-center justify-center text-yellow-400">
            <span className="relative flex h-16 w-16 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-yellow-500/30" />
              <span className="absolute inset-2 rounded-full border border-yellow-500/40 mission-sweep">
                <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400" />
              </span>
              <Lock className="relative h-6 w-6" />
            </span>
          </div>

          <h1 className="mb-2 text-center text-3xl font-black uppercase italic tracking-tight text-yellow-500">
            {t.missionAccess}
          </h1>
          <p className="mb-8 text-center text-sm text-gray-400">{t.tagline}</p>

          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 rtl:left-auto rtl:right-4" />
              <Input
                value="field-agent-2026"
                readOnly
                className="h-14 rounded-2xl border-white/10 bg-black/40 pl-12 pr-4 text-sm text-gray-300 rtl:pl-4 rtl:pr-12"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 rtl:left-auto rtl:right-4" />
              <Input
                type={show ? 'text' : 'password'}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t.accessCodePlaceholder}
                className="h-14 rounded-2xl border-white/10 bg-black/40 pl-12 pr-12 text-sm text-white rtl:pl-12 rtl:pr-12"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition-colors hover:text-yellow-400 rtl:left-4 rtl:right-auto"
                aria-label="toggle"
              >
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <div className="relative">
              <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 rtl:left-auto rtl:right-4" />
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                className="h-14 rounded-2xl border-white/10 bg-black/40 pl-12 pr-4 text-sm text-white rtl:pl-4 rtl:pr-12"
                dir="ltr"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-14 w-full rounded-2xl bg-yellow-500 text-base font-black uppercase italic tracking-widest text-black hover:bg-yellow-400 disabled:opacity-60"
            >
              {loading ? '…' : t.submit}
            </Button>
          </div>

          <div className="mt-6 flex flex-col items-center gap-2 text-sm text-gray-500">
            <button
              type="button"
              onClick={() => toast.info(t.commandCenter)}
              className="hover:text-yellow-400"
            >
              {t.newSoldier} <span className="text-yellow-500 underline-offset-4 hover:underline">{t.createAccount}</span>
            </button>
            <button
              type="button"
              onClick={() => toast.info(t.commandCenter)}
              className="text-xs hover:text-yellow-400"
            >
              {t.forgotPassword}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-gray-600">
          SYS://{t.commandCenter} · <span className="text-yellow-500/70">{t.status}: {t.online}</span>
        </p>
      </div>
    </main>
  )
}
