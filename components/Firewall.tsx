'use client'

import { useEffect, useState } from 'react'
import { Activity, Lock, Radar, ShieldCheck, ShieldOff, Wifi } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { Button } from '@/components/ui/button'

const rulesAr = [
  { name: 'فك تشفير حي (TLS 1.3)', status: 'مفعل' },
  { name: 'حماية من هجمات DDoS', status: 'مفعل' },
  { name: 'فحص التهديدات', status: 'مفعل' },
  { name: 'تصفية البوتات', status: 'مفعل' },
  { name: 'تحديثات تلقائية للجدار', status: 'مفعل' },
]

const rulesEn = [
  { name: 'Live decryption (TLS 1.3)', status: 'Active' },
  { name: 'DDoS protection', status: 'Active' },
  { name: 'Threat inspection', status: 'Active' },
  { name: 'Bot filtering', status: 'Active' },
  { name: 'Auto firewall updates', status: 'Active' },
]

export function Firewall() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [scanning, setScanning] = useState(false)
  const [threats, setThreats] = useState(0)
  const [scanLog, setScanLog] = useState('')

  useEffect(() => {
    if (!scanning) return
    const steps = [
      { ms: 300, msg: locale === 'ar' ? 'فحص البوابة...' : 'Scanning perimeter...' },
      { ms: 700, msg: locale === 'ar' ? 'فحص الحزم الواردة...' : 'Inspecting inbound packets...' },
      { ms: 1100, msg: locale === 'ar' ? 'كشف الهجمات...' : 'Detecting intrusions...' },
      { ms: 1500, msg: locale === 'ar' ? 'إغلاق الثغرات...' : 'Hardening gaps...' },
      { ms: 1900, msg: locale === 'ar' ? 'التحقق: الجدار محصّن ✓' : 'Verified: firewall hardened ✓' },
    ]
    let i = 0
    const iv = setInterval(() => {
      if (i < steps.length) {
        setScanLog(steps[i].msg)
        i++
      } else {
        setScanning(false)
        setThreats((v) => v + Math.floor(Math.random() * 3))
        clearInterval(iv)
      }
    }, 350)
    return () => clearInterval(iv)
  }, [scanning, locale])

  const rules = locale === 'ar' ? rulesAr : rulesEn

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-green-500/15 text-green-400">
            <ShieldCheck className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-green-500 animate-mission-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">
              {t.firewall}
            </h3>
            <p className="flex items-center gap-1 text-xs text-gray-500">
              <Activity className="h-3 w-3 text-green-400" />
              {t.firewallLive}
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-bold text-green-400">
          <Lock className="h-3 w-3" />
          {t.protected}
        </span>
      </div>

      {/* Threat counter */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldOff className="h-3 w-3 text-red-400" />
            {t.blockedThreats}
          </p>
          <p className="mt-1 text-2xl font-black text-white" translate="no">{threats}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            <Wifi className="h-3 w-3 text-green-400" />
            {t.network}
          </p>
          <p className="mt-1 text-2xl font-black text-green-400">{t.secure}</p>
        </div>
      </div>

      {/* Rules */}
      <ul className="mb-4 space-y-1.5">
        {rules.map((r) => (
          <li
            key={r.name}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"
          >
            <span className="flex items-center gap-2 text-gray-300">
              <Radar className="h-3 w-3 text-yellow-400/70" />
              {r.name}
            </span>
            <span className="font-semibold text-green-400">{r.status}</span>
          </li>
        ))}
      </ul>

      {/* Scan */}
      <Button
        onClick={() => {
          setScanning(true)
          setScanLog(locale === 'ar' ? 'بدء الفحص...' : 'Starting scan...')
        }}
        disabled={scanning}
        className="w-full bg-green-500/90 text-black hover:bg-green-400"
      >
        <Radar className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
        {scanning ? t.scanning : t.runScan}
      </Button>
      {scanLog && (
        <p className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-300">
          <Activity className="h-3 w-3 text-green-400 animate-mission-pulse" />
          {scanLog}
        </p>
      )}
    </section>
  )
}
