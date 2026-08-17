'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart3,
  Eye,
  Heart,
  LogOut,
  Shield,
  Users,
} from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { Button } from '@/components/ui/button'
import { LanguageToggle } from '@/components/LanguageToggle'
import { DokkiAssistant } from '@/components/DokkiAssistant'
import { ViralStudio } from '@/components/ViralStudio'
import { Firewall } from '@/components/Firewall'
import { MediaTranslator } from '@/components/MediaTranslator'
import { ContactMe } from '@/components/ContactMe'
import { FutureArsenal } from '@/components/FutureArsenal'
import { Support } from '@/components/Support'
import { LiveTV } from '@/components/LiveTV'
import { ReportPolice } from '@/components/ReportPolice'
import { TikTokConnection } from '@/components/TikTokConnection'

const AUTH_KEY = 'mission-auth'

const stats: Array<{
  key: 'followers' | 'views' | 'likes' | 'engagement'
  value: string
  delta: string
  icon: typeof Users
}> = [
  { key: 'followers', value: '248K', delta: '+12%', icon: Users },
  { key: 'views', value: '6.4M', delta: '+28%', icon: Eye },
  { key: 'likes', value: '890K', delta: '+19%', icon: Heart },
  { key: 'engagement', value: '7.8%', delta: '+2%', icon: BarChart3 },
]

export default function CommandCenterPage() {
  const router = useRouter()
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    let ok = false
    try {
      ok = window.sessionStorage.getItem(AUTH_KEY) === 'granted'
    } catch {
      /* ignore */
    }
    if (!ok) {
      router.replace('/')
      return
    }
    setAuthorized(true)
  }, [router])

  function handleLogout() {
    try {
      window.sessionStorage.removeItem(AUTH_KEY)
    } catch {
      /* ignore */
    }
    router.replace('/')
  }

  if (!authorized) {
    return null
  }

  return (
    <main className="relative min-h-screen overflow-hidden mission-radial mission-grid">
      <div className="pointer-events-none absolute inset-0 mission-scanlines" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col gap-6 p-4 sm:p-6">
        {/* Top bar */}
        <header className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#121317]/80 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-yellow-500/15 text-yellow-400">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-black uppercase italic tracking-tight text-yellow-500">
                {t.commandCenter}
              </h1>
              <p className="text-xs text-gray-500">
                {t.welcome} · @lmkhizeni2
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-yellow-400"
              aria-label={t.logout}
            >
              <LogOut className="h-5 w-5 rtl:rotate-180" />
            </Button>
          </div>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map(({ key, value, delta, icon: Icon }) => (
            <div
              key={key}
              className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow-500/15 text-yellow-400">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-semibold text-green-400">
                  {delta}
                </span>
              </div>
              <p className="text-2xl font-black text-white">{value}</p>
              <p className="text-sm text-gray-500">{t[key]}</p>
            </div>
          ))}
        </section>

        <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
          {/* Assistant panel */}
          <div className="flex min-h-[420px] flex-1 flex-col">
            <DokkiAssistant />
          </div>

          {/* Side column */}
          <aside className="flex w-full flex-col gap-4 lg:w-80">
            {/* Status */}
            <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-300">
                {t.status}
              </h3>
              <div className="space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-gray-400">
                  <span>{t.commandCenter}</span>
                  <span className="flex items-center gap-1.5 text-green-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-mission-pulse" />
                    {t.online}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>{t.clearance}</span>
                  <span className="text-yellow-400">ALPHA</span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>{t.threatLevel}</span>
                  <span className="text-yellow-400">LOW</span>
                </div>
              </div>
            </section>

            {/* Report Police */}
            <ReportPolice />

            {/* Live TV */}
            <LiveTV />

            {/* TikTok Connection */}
            <TikTokConnection />

            {/* Viral Studio */}
            <ViralStudio />

            {/* Media Translator */}
            <MediaTranslator />

            {/* Support */}
            <Support />

            {/* Future Arsenal */}
            <FutureArsenal />

            {/* Firewall */}
            <Firewall />

            {/* Contact */}
            <ContactMe />
          </aside>
        </div>
      </div>
    </main>
  )
}
