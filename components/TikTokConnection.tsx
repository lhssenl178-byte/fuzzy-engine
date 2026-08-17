'use client'

import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, Link2, Loader2, RefreshCw, Send } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { Button } from '@/components/ui/button'

type Status = {
  configured: boolean
  connected: boolean
  authUrl: string | null
  handle: string | null
}

export function TikTokConnection() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)

  const [status, setStatus] = useState<Status | null>(null)
  const [clientKey, setClientKey] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [handle, setHandle] = useState('lmkhizeni2')
  const [saving, setSaving] = useState(false)
  const [savingMsg, setSavingMsg] = useState('')

  // Publish form
  const [title, setTitle] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [publishMsg, setPublishMsg] = useState('')

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/tiktok/status')
      const json = (await res.json()) as { success?: boolean; data?: Status }
      if (json.success && json.data) setStatus(json.data)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    loadStatus()
  }, [loadStatus])

  async function handleSave() {
    setSaving(true)
    setSavingMsg('')
    try {
      const res = await fetch('/api/tiktok/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientKey, clientSecret, handle }),
      })
      const json = (await res.json()) as { success?: boolean; error?: string }
      if (!res.ok || !json.success) {
        setSavingMsg(json.error ?? t.postFailed)
      } else {
        setClientKey('')
        setClientSecret('')
        setHandle('')
        await loadStatus()
      }
    } catch {
      setSavingMsg(t.postFailed)
    } finally {
      setSaving(false)
    }
  }

  async function handlePublish() {
    setPublishing(true)
    setPublishMsg('')
    try {
      const res = await fetch('/api/tiktok/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, videoUrl }),
      })
      const json = (await res.json()) as { success?: boolean; error?: string }
      if (!res.ok || !json.success) {
        setPublishMsg(json.error ?? t.postFailed)
      } else {
        setPublishMsg(t.publishedOk)
        setTitle('')
        setVideoUrl('')
      }
    } catch {
      setPublishMsg(t.postFailed)
    } finally {
      setPublishing(false)
    }
  }

  const badge = (ok: boolean, okLabel: string, koLabel: string) => (
    <span
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        ok ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-yellow-500'}`} />
      {ok ? okLabel : koLabel}
    </span>
  )

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-gray-300">
          <Link2 className="h-4 w-4 text-yellow-400" />
          {t.tiktokConnect}
        </h3>
        <button
          onClick={loadStatus}
          className="rounded-lg p-1 text-gray-500 transition-colors hover:text-yellow-400"
          aria-label={t.reconnect}
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Connection status */}
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <span className="text-xs font-mono text-gray-400">{t.connectedStatus}</span>
        {status === null ? (
          <span className="text-xs text-gray-500">
            <Loader2 className="mr-1 inline h-3 w-3 animate-spin" />
            {t.connecting}
          </span>
        ) : status.connected ? (
          badge(true, t.connected, t.connected)
        ) : status.configured ? (
          badge(false, t.notConnected, t.notConnected)
        ) : (
          badge(false, t.notConfigured, t.notConfigured)
        )}
      </div>

      {status?.handle && (
        <div className="mb-3 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-2">
          <span className="text-xs font-mono text-gray-400">@</span>
          <span className="text-sm font-semibold text-yellow-400" dir="ltr">
            {status.handle}
          </span>
        </div>
      )}

      {/* Quick access to the linked TikTok profile */}
      <a
        href={`https://www.tiktok.com/@${handle.trim().replace(/^@/, '')}`}
        target="_blank"
        rel="noreferrer"
        className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
      >
        <ExternalLink className="h-4 w-4 text-yellow-400" />
        {t.tiktokConnect}: @{handle.trim().replace(/^@/, '')}
      </a>

      {/* Credentials form */}
      <div className="space-y-2.5">
        <input
          type="text"
          value={clientKey}
          onChange={(e) => setClientKey(e.target.value)}
          placeholder={t.clientKeyPlaceholder}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
          dir="ltr"
        />
        <input
          type="password"
          value={clientSecret}
          onChange={(e) => setClientSecret(e.target.value)}
          placeholder={t.clientSecretPlaceholder}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
          dir="ltr"
        />
        <input
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder={t.handlePlaceholder}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
          dir="ltr"
        />
        <Button
          onClick={handleSave}
          disabled={saving || !clientKey || !clientSecret}
          className="w-full bg-yellow-500 text-black hover:bg-yellow-400"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {t.saveCredentials}
        </Button>
        {savingMsg && <p className="text-xs text-red-400">{savingMsg}</p>}
      </div>

      {/* Authorize */}
      {status?.configured && !status.connected && (
        <a
          href={status.authUrl ?? '#'}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-2.5 text-sm font-semibold text-yellow-400 transition-colors hover:bg-yellow-500/20"
        >
          <ExternalLink className="h-4 w-4" />
          {t.authorizeTiktok}
        </a>
      )}

      {/* Publish */}
      {status?.connected && (
        <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.postTitlePlaceholder}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
          />
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder={t.videoUrlPlaceholder}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
            dir="ltr"
          />
          <Button
            onClick={handlePublish}
            disabled={publishing || !title || !videoUrl}
            className="w-full bg-yellow-500 text-black hover:bg-yellow-400"
          >
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {publishing ? t.publishing : t.publishToTiktok}
          </Button>
          {publishMsg && (
            <p className={`text-xs ${publishMsg === t.publishedOk ? 'text-green-400' : 'text-red-400'}`}>
              {publishMsg}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
