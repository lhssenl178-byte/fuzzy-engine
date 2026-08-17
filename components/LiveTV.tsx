'use client'

import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { CalendarClock, CheckCircle2, Clock, Flag, Maximize, MonitorPlay, Pause, Play, Plus, Radio, Trash2, Trophy, Tv, Volume2, X } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'

type Channel = {
  id: string
  name: string
  meta: string
  src?: string
  youtube?: string
}

type Match = {
  id: string
  status: 'live' | 'upcoming' | 'finished'
  home: string
  away: string
  homeScore?: string
  awayScore?: string
  time: string
  competition: string
  src?: string
}

const matches: Match[] = [
  {
    id: 'm-live-1',
    status: 'live',
    home: 'الأسود المغربية',
    away: 'نجوم إفريقيا',
    homeScore: '2',
    awayScore: '1',
    time: '60\'',
    competition: 'دوري الأبطال',
    src: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
  },
  {
    id: 'm-live-2',
    status: 'live',
    home: 'ريال مدريد',
    away: 'برشلونة',
    homeScore: '1',
    awayScore: '1',
    time: '45\'',
    competition: 'الدوري الإسباني',
    src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'm-up-1',
    status: 'upcoming',
    home: 'الأسود المغربية',
    away: 'فريق النجم',
    time: '21:00',
    competition: 'دوري الأبطال',
  },
  {
    id: 'm-up-2',
    status: 'upcoming',
    home: 'مانشستر سيتي',
    away: 'ليفربول',
    time: '19:30',
    competition: 'الدوري الإنجليزي',
  },
  {
    id: 'm-fn-1',
    status: 'finished',
    home: 'الأسود المغربية',
    away: 'المنتخب المصري',
    homeScore: '3',
    awayScore: '2',
    time: 'انتهت',
    competition: 'نهائي كأس الأمم',
    src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'm-fn-2',
    status: 'finished',
    home: 'باريس سان جيرمان',
    away: 'بايرن ميونخ',
    homeScore: '2',
    awayScore: '0',
    time: 'انتهت',
    competition: 'دوري أبطال أوروبا',
    src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
]

const channels: Channel[] = [
  {
    id: 'alaraby',
    name: 'العربي TV',
    meta: 'Live · أخبار',
    youtube: 'e2RgSa1Wt5o',
  },
  {
    id: 'aljazeera',
    name: 'الجزيرة',
    meta: 'Live · أخبار',
    youtube: 'bNyUyrR0PHo',
  },
  {
    id: 'alhadath',
    name: 'الحدث',
    meta: 'Live · أخبار',
    youtube: '-EEHXzLNS6o',
  },
  {
    id: 'alarabiya',
    name: 'العربية',
    meta: 'Live · أخبار',
    youtube: 'n7eQejkXbnM',
  },
  {
    id: 'bbc-arabic',
    name: 'BBC عربي',
    meta: 'Live · أخبار',
    youtube: 'O1pGmVtj2Y8',
  },
  {
    id: 'mayadeen',
    name: 'الميادين',
    meta: 'Live · أخبار',
    youtube: 'fI7UM-DQI4I',
  },
  {
    id: 'bein-xtra',
    name: 'beIN Sports Xtra',
    meta: 'Live · رياضة · مجاني',
    youtube: 'QXw3ryva6MI',
  },
  {
    id: 'bb-bunny',
    name: 'Big Buck Bunny',
    meta: 'HD · Demo',
    src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'tears-of-steel',
    name: 'Tears of Steel',
    meta: 'HD · Movie',
    src: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
  },
  {
    id: 'akamai-live',
    name: 'Akamai Live',
    meta: 'Live · 24/7',
    src: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
  },
]

const USER_MATCHES_KEY = 'mission-user-matches'
const USER_CHANNELS_KEY = 'mission-user-channels'

function supportsHls(): boolean {
  if (typeof window === 'undefined') return false
  const v = document.createElement('video')
  return v.canPlayType('application/vnd.apple.mpegurl') !== ''
}

function parseM3u(text: string): Channel[] {
  const lines = text.split(/\r?\n/)
  const out: Channel[] = []
  let pending: string | null = null
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.startsWith('#EXTINF')) {
      pending = line
    } else if (line && !line.startsWith('#')) {
      // This line is a URI
      const url = line.split(/\s+/)[0]
      if (!/^https?:\/\//i.test(url)) continue
      let name = ''
      if (pending) {
        const nameMatch = pending.match(/tvg-name="([^"]+)"/i)
        if (nameMatch) name = nameMatch[1]
        else {
          const afterComma = pending.split(',').pop()?.trim() ?? ''
          if (afterComma) name = afterComma
        }
      }
      if (!name) name = url.split('/').pop() || url
      out.push({ id: `m3u-${out.length}-${Date.now()}`, name, meta: 'IPTV', src: url })
      pending = null
    }
  }
  return out
}

export function LiveTV() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const hlsRef = useRef<Hls | null>(null)

  const [current, setCurrent] = useState<Channel>(channels[0])
  const [customUrl, setCustomUrl] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [loading, setLoading] = useState(false)

  const [userMatches, setUserMatches] = useState<Match[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(USER_MATCHES_KEY)
      return raw ? (JSON.parse(raw) as Match[]) : []
    } catch {
      return []
    }
  })
  const [showForm, setShowForm] = useState(false)
  const [added, setAdded] = useState(false)
  const [form, setForm] = useState({
    home: '',
    away: '',
    status: 'upcoming' as Match['status'],
    homeScore: '',
    awayScore: '',
    time: '',
    src: '',
  })

  const [userChannels, setUserChannels] = useState<Channel[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(USER_CHANNELS_KEY)
      return raw ? (JSON.parse(raw) as Channel[]) : []
    } catch {
      return []
    }
  })
  const [m3uText, setM3uText] = useState('')
  const [importing, setImporting] = useState(false)
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [m3uUrl, setM3uUrl] = useState('')
  const [fetchingUrl, setFetchingUrl] = useState(false)

  function persistChannels(list: Channel[]) {
    setUserChannels(list)
    try {
      window.localStorage.setItem(USER_CHANNELS_KEY, JSON.stringify(list))
    } catch {
      /* ignore */
    }
  }

  function importM3u(e: React.FormEvent) {
    e.preventDefault()
    const text = m3uText.trim()
    if (!text) return
    setImporting(true)
    setImportMsg(null)
    // Let the UI show "importing" briefly
    window.setTimeout(() => {
      try {
        const parsed = parseM3u(text)
        if (parsed.length === 0) {
          setImportMsg({ ok: false, text: t.parseError })
        } else {
          persistChannels([...parsed, ...userChannels])
          setImportMsg({ ok: true, text: t.importedOk })
        }
      } catch {
        setImportMsg({ ok: false, text: t.parseError })
      }
      setImporting(false)
      setM3uText('')
    }, 300)
  }

  async function fetchM3uUrl(e: React.FormEvent) {
    e.preventDefault()
    const url = m3uUrl.trim()
    if (!url) return
    setFetchingUrl(true)
    setImportMsg(null)
    const res = await apiClient.post<{ channels: Channel[] }>('/api/m3u', { url })
    setFetchingUrl(false)
    if (res.success && res.data.channels.length > 0) {
      persistChannels([...res.data.channels, ...userChannels])
      setImportMsg({ ok: true, text: t.importedOk })
      setM3uUrl('')
    } else {
      setImportMsg({ ok: false, text: t.fetchError })
    }
  }

  function persist(list: Match[]) {
    setUserMatches(list)
    try {
      window.localStorage.setItem(USER_MATCHES_KEY, JSON.stringify(list))
    } catch {
      /* ignore */
    }
  }

  function teardown() {
    if (hlsRef.current) {
      hlsRef.current.destroy()
      hlsRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.removeAttribute('src')
      videoRef.current.load()
    }
  }

  function playSource(src: string | undefined, channel: Channel) {
    teardown()
    setCurrent(channel)
    if (channel.youtube) {
      setLoading(false)
      setIsPlaying(true)
      return
    }
    if (!src) return
    setLoading(true)
    setIsPlaying(false)
    const video = videoRef.current
    if (!video) return

    if (src && src.endsWith('.m3u8') && !supportsHls() && Hls.isSupported()) {
      const hls = new Hls()
      hlsRef.current = hls
      hls.loadSource(src)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false)
        video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
      })
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setLoading(false)
          setIsPlaying(false)
        }
      })
    } else {
      video.src = src
      video.onloadeddata = () => setLoading(false)
      video.onerror = () => {
        setLoading(false)
        setIsPlaying(false)
      }
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    }
  }

  useEffect(() => {
    playSource(current.src, current)
    return () => teardown()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function togglePlay() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {})
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  function toggleFullscreen() {
    const video = videoRef.current
    if (!video) return
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      video.requestFullscreen()
    }
  }

  function playMatch(m: Match) {
    if (!m.src) return
    playSource(m.src, {
      id: m.id,
      name: `${m.home} × ${m.away}`,
      meta: m.status === 'live' ? t.liveBadge : t.replay,
      src: m.src,
    })
  }

  function addMatch(e: React.FormEvent) {
    e.preventDefault()
    const home = form.home.trim()
    const away = form.away.trim()
    if (!home || !away) return
    const m: Match = {
      id: `user-${Date.now()}`,
      status: form.status,
      home,
      away,
      homeScore: form.homeScore.trim() || undefined,
      awayScore: form.awayScore.trim() || undefined,
      time: form.time.trim() || (form.status === 'finished' ? 'انتهت' : '—'),
      competition: t.myMatches,
      src: form.src.trim() || undefined,
    }
    persist([m, ...userMatches])
    setAdded(true)
    setTimeout(() => setAdded(false), 2500)
    setForm({ home: '', away: '', status: 'upcoming', homeScore: '', awayScore: '', time: '', src: '' })
    setShowForm(false)
  }

  function removeMatch(id: string) {
    persist(userMatches.filter((m) => m.id !== id))
  }

  function submitCustom(e: React.FormEvent) {
    e.preventDefault()
    const url = customUrl.trim()
    if (!url) return
    playSource(url, {
      id: 'custom',
      name: url.split('/').pop() || url,
      meta: t.channelQuality,
      src: url,
    })
    setCustomUrl('')
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-[#121317]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
            <Tv className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-500 animate-mission-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-200">{t.liveTV}</h3>
            <p className="flex items-center gap-1 text-xs text-gray-500">
              <Radio className="h-3 w-3 text-red-400" />
              {t.liveTVDesc}
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-bold text-red-400">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-mission-pulse" />
          {t.liveBadge}
        </span>
      </div>

      {/* Player */}
      <div className="relative mb-4 overflow-hidden rounded-2xl border border-white/10 bg-black">
        {current.youtube ? (
          <div className="aspect-video w-full">
            <iframe
              src={`https://www.youtube.com/embed/${current.youtube}?autoplay=1&rel=0&modestbranding=1`}
              title={current.name}
              className="h-full w-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              className="aspect-video w-full object-contain"
              playsInline
              controls={false}
            />
            {loading && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-center">
                <MonitorPlay className="h-8 w-8 animate-pulse text-red-400" />
                <p className="text-xs font-semibold text-gray-300">
                  {locale === 'ar' ? 'جارٍ الاتصال بالبث...' : 'Connecting to stream...'}
                </p>
              </div>
            )}
            {!isPlaying && !loading && (
              <button
                onClick={togglePlay}
                aria-label={t.paused}
                className="absolute inset-0 flex items-center justify-center bg-black/40 transition hover:bg-black/30"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/90 text-white shadow-lg">
                  <Play className="h-6 w-6 translate-x-0.5" />
                </span>
              </button>
            )}
            {/* controls */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center gap-2 bg-gradient-to-t from-black/80 to-transparent px-3 py-2">
              <span className="flex items-center gap-1.5 rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-mission-pulse" />
                {t.liveBadge}
              </span>
              <button
                onClick={togglePlay}
                aria-label={isPlaying ? 'pause' : 'play'}
                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <span className="flex items-center gap-1 text-[10px] text-gray-300">
                <Volume2 className="h-3 w-3" />
                {t.nowPlaying}
              </span>
              <span className="ml-auto max-w-[40%] truncate text-[10px] font-semibold text-white">
                {current.name}
              </span>
              <button
                onClick={toggleFullscreen}
                aria-label="fullscreen"
                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <Maximize className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Channels */}
      <div className="mb-4">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-gray-400">
          <Radio className="h-3 w-3 text-red-400" />
          {t.channelsTitle}
        </p>
        <div className="grid grid-cols-1 gap-2">
          {channels.map((ch) => {
            const active = ch.id === current.id
            return (
              <button
                key={ch.id}
                onClick={() => playSource(ch.src, ch)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                  active
                    ? 'border-red-500/50 bg-red-500/10 text-white'
                    : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Tv className={`h-3.5 w-3.5 ${active ? 'text-red-400' : 'text-gray-500'}`} />
                  {ch.name}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500">{ch.meta}</span>
                  {active && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-mission-pulse" />
                      {t.liveBadge}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Add your own match */}
      <div className="mb-4 rounded-2xl border border-dashed border-yellow-500/40 bg-yellow-500/5 p-3">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-yellow-400">
            <Plus className="h-3.5 w-3.5" />
            {t.addMatch}
          </p>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-1 rounded-lg bg-yellow-500/15 px-2.5 py-1 text-[11px] font-bold text-yellow-400 transition hover:bg-yellow-500/25"
          >
            {showForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            {showForm ? '✕' : t.addMatch}
          </button>
        </div>
        <p className="mt-1 text-[11px] text-gray-500">{t.addMatchDesc}</p>

        {showForm && (
          <form onSubmit={addMatch} className="mt-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                value={form.home}
                onChange={(e) => setForm({ ...form, home: e.target.value })}
                placeholder={t.matchHomePlaceholder}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
              />
              <input
                value={form.away}
                onChange={(e) => setForm({ ...form, away: e.target.value })}
                placeholder={t.matchAwayPlaceholder}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['live', 'upcoming', 'finished'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm({ ...form, status: s })}
                  className={`rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                    form.status === s
                      ? 'border-yellow-500/60 bg-yellow-500/15 text-yellow-400'
                      : 'border-white/10 bg-white/5 text-gray-400'
                  }`}
                >
                  {s === 'live' ? t.liveNow : s === 'upcoming' ? t.upcoming : t.replays}
                </button>
              ))}
            </div>

            {form.status !== 'upcoming' && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={form.homeScore}
                  onChange={(e) => setForm({ ...form, homeScore: e.target.value })}
                  placeholder={t.matchScoreHome}
                  inputMode="numeric"
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
                />
                <input
                  value={form.awayScore}
                  onChange={(e) => setForm({ ...form, awayScore: e.target.value })}
                  placeholder={t.matchScoreAway}
                  inputMode="numeric"
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
                />
              </div>
            )}

            <input
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              placeholder={t.matchTimeLabel}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
            />
            <input
              value={form.src}
              onChange={(e) => setForm({ ...form, src: e.target.value })}
              placeholder={t.matchStreamPlaceholder}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-yellow-500/90 py-2 text-xs font-bold text-black transition hover:bg-yellow-400"
            >
              <Plus className="mr-1 inline h-3.5 w-3.5" />
              {t.addMatchBtn}
            </button>
          </form>
        )}

        {added && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-green-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t.matchAdded}
          </p>
        )}

        {userMatches.length > 0 && (
          <div className="mt-3 space-y-2">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-yellow-400/80">
              <Flag className="h-3 w-3" />
              {t.myMatches}
            </p>
            {userMatches.map((m) => (
              <div key={m.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex-1 text-right font-semibold text-gray-200">{m.home}</span>
                  <div className="flex items-center gap-1.5 rounded-lg bg-black/40 px-2 py-1 font-black text-white">
                    {m.status === 'upcoming' ? (
                      <span className="text-[10px] font-bold text-yellow-400">VS</span>
                    ) : (
                      <>
                        <span translate="no">{m.homeScore ?? '–'}</span>
                        <span className="text-gray-600">:</span>
                        <span translate="no">{m.awayScore ?? '–'}</span>
                      </>
                    )}
                  </div>
                  <span className="flex-1 font-semibold text-gray-200">{m.away}</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[10px] text-gray-500">
                    <Clock className="h-3 w-3" />
                    {m.time}
                    {m.status === 'live' && <span className="font-bold text-red-400"> · {t.liveNow}</span>}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {m.status === 'upcoming' ? (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-yellow-400">
                        <Clock className="h-3 w-3" />
                        {t.comingUp}
                      </span>
                    ) : m.src ? (
                      <button
                        onClick={() => playMatch(m)}
                        className="flex items-center gap-1 rounded-lg bg-red-500/90 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-red-500"
                      >
                        <Play className="h-3 w-3" />
                        {m.status === 'live' ? t.watchNow : t.replay}
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-500">{t.needStreamUrl}</span>
                    )}
                    <button
                      onClick={() => removeMatch(m.id)}
                      aria-label={t.deleteMatch}
                      className="rounded-lg bg-red-500/10 p-1 text-red-400 transition hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Matches */}
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
            <CalendarClock className="h-3 w-3 text-yellow-400" />
            {t.matchesTitle}
          </p>
          <p className="text-[10px] text-gray-500">{t.matchesDesc}</p>
        </div>

        {/* Live now */}
        <p className="mb-1.5 mt-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-red-400">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-mission-pulse" />
          {t.liveNow}
        </p>
        <div className="space-y-2">
          {matches.filter((m) => m.status === 'live').map((m) => (
            <MatchCard key={m.id} m={m} t={t} onPlay={() => m.src && playSource(m.src!, {
              id: m.id, name: `${m.home} × ${m.away}`, meta: t.liveBadge, src: m.src!,
            })} />
          ))}
        </div>

        {/* Upcoming */}
        <p className="mb-1.5 mt-4 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
          <Clock className="h-3 w-3 text-yellow-400" />
          {t.upcoming}
        </p>
        <div className="space-y-2">
          {matches.filter((m) => m.status === 'upcoming').map((m) => (
            <MatchCard key={m.id} m={m} t={t} onPlay={() => {}} />
          ))}
        </div>

        {/* Replays */}
        <p className="mb-1.5 mt-4 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
          <Flag className="h-3 w-3 text-gray-500" />
          {t.replays}
        </p>
        <div className="space-y-2">
          {matches.filter((m) => m.status === 'finished').map((m) => (
            <MatchCard key={m.id} m={m} t={t} onPlay={() => m.src && playSource(m.src!, {
              id: m.id, name: `${m.home} × ${m.away}`, meta: t.replay, src: m.src!,
            })} />
          ))}
        </div>
      </div>

      {/* Custom stream */}
      <form onSubmit={submitCustom} className="flex gap-2">
        <input
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          placeholder={locale === 'ar' ? 'ألصق رابط بث (m3u8 أو mp4)...' : 'Paste a stream URL (.m3u8 / .mp4)...'}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-red-500/50"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-red-500/90 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500"
        >
          <Play className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Import M3U */}
      <div className="mt-4 rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-3">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-200">
            <Radio className="h-3.5 w-3.5 text-yellow-400" />
            {t.importM3u}
          </p>
          {userChannels.length > 0 && (
            <button
              onClick={() => persistChannels([])}
              className="rounded-lg bg-white/5 px-2 py-1 text-[10px] font-semibold text-red-400 transition hover:bg-red-500/10"
            >
              <Trash2 className="mr-1 inline h-3 w-3" />
              {t.removeAll}
            </button>
          )}
        </div>
        <p className="mt-1 text-[11px] text-gray-500">{t.importM3uDesc}</p>

        <form onSubmit={fetchM3uUrl} className="mt-2 flex gap-2">
          <input
            value={m3uUrl}
            onChange={(e) => setM3uUrl(e.target.value)}
            placeholder={t.m3uUrlPlaceholder}
            dir="ltr"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-gray-200 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
          />
          <button
            type="submit"
            disabled={fetchingUrl || !m3uUrl.trim()}
            className="shrink-0 rounded-xl bg-yellow-500/90 px-3 py-2 text-xs font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50"
          >
            {fetchingUrl ? t.fetchingUrl : t.fetchBtn}
          </button>
        </form>

        <div className="my-2 flex items-center gap-2 text-[10px] uppercase tracking-wider text-gray-600">
          <span className="h-px flex-1 bg-white/10" />
          {locale === 'ar' ? 'أو' : 'OR'}
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={importM3u} className="space-y-2">
          <textarea
            value={m3uText}
            onChange={(e) => setM3uText(e.target.value)}
            placeholder={t.m3uPlaceholder}
            rows={3}
            className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-[10px] leading-relaxed text-gray-300 placeholder:text-gray-600 outline-none focus:border-yellow-500/50"
          />
          <button
            type="submit"
            disabled={importing || !m3uText.trim()}
            className="w-full rounded-xl bg-yellow-500/90 py-2 text-xs font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50"
          >
            {importing ? t.importing : t.importBtn}
          </button>
        </form>

        {importMsg && (
          <p
            className={`mt-2 flex items-center gap-1.5 text-[11px] font-semibold ${
              importMsg.ok ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {importMsg.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            {importMsg.text}
          </p>
        )}

        {userChannels.length > 0 && (
          <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-yellow-400/80">
              <Tv className="h-3 w-3" />
              {t.myChannels}
              <span className="rounded-full bg-white/5 px-1.5 text-[9px]" translate="no">{userChannels.length}</span>
            </p>
            {userChannels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => playSource(ch.src, ch)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                  current.id === ch.id
                    ? 'border-yellow-500/50 bg-yellow-500/10 text-white'
                    : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Tv className={`h-3 w-3 shrink-0 ${current.id === ch.id ? 'text-yellow-400' : 'text-gray-500'}`} />
                  <span className="truncate">{ch.name}</span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  <span className="text-[9px] text-gray-500">{ch.meta}</span>
                  {current.id === ch.id && (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-red-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-mission-pulse" />
                      {t.liveBadge}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        <p className="mt-3 border-t border-white/5 pt-2 text-[10px] leading-relaxed text-gray-600">
          {t.realSourceNote}
        </p>
      </div>
    </section>
  )
}

type MatchCardProps = {
  m: Match
  t: ReturnType<typeof getDictionary>
  onPlay: () => void
}

function MatchCard({ m, t, onPlay }: MatchCardProps) {
  const isLive = m.status === 'live'
  const isUpcoming = m.status === 'upcoming'
  const isFinished = m.status === 'finished'

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-500">
          <Trophy className="h-3 w-3 text-yellow-400/70" />
          {m.competition}
        </span>
        {isLive && (
          <span className="flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-mission-pulse" />
            {t.liveNow}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={`flex-1 text-right font-semibold ${isFinished ? 'text-gray-400' : 'text-gray-200'}`}>
          {m.home}
        </span>
        <div className="flex items-center gap-1.5 rounded-lg bg-black/40 px-2 py-1 font-black text-white">
          {m.status === 'upcoming' ? (
            <span className="text-[10px] font-bold text-yellow-400">VS</span>
          ) : (
            <>
              <span translate="no">{m.homeScore ?? '–'}</span>
              <span className="text-gray-600">:</span>
              <span translate="no">{m.awayScore ?? '–'}</span>
            </>
          )}
        </div>
        <span className="flex-1 font-semibold text-gray-200">{m.away}</span>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span className="flex items-center gap-1 text-[10px] text-gray-500">
          <Clock className="h-3 w-3" />
          {m.time}
        </span>
        {isUpcoming ? (
          <span className="flex items-center gap-1 text-[10px] font-semibold text-yellow-400">
            <Clock className="h-3 w-3" />
            {t.comingUp}
          </span>
        ) : (
          <button
            onClick={onPlay}
            className="flex items-center gap-1 rounded-lg bg-red-500/90 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-red-500"
          >
            <Play className="h-3 w-3" />
            {isLive ? t.watchNow : t.replay}
          </button>
        )}
      </div>
    </div>
  )
}
