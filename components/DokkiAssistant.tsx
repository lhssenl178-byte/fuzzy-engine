'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles } from 'lucide-react'

import { useLanguage, getDictionary } from '@/lib/language-store'
import { apiClient } from '@/lib/request'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

type Msg = { role: 'user' | 'assistant'; content: string }

const starters: Record<string, string[]> = {
  ar: [
    'شو رأيك بقصتي الجديدة؟',
    'اعطيني فكرة مقطع قوية',
    'اقترح لي هاشتاقات لفيديو عن السفر',
  ],
  en: [
    'What do you think of my new story?',
    'Give me a strong video idea',
    'Suggest hashtags for a travel video',
  ],
}

export function DokkiAssistant() {
  const locale = useLanguage((s) => s.locale)
  const t = getDictionary(locale)
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content:
        locale === 'ar'
          ? 'يا هلا، أنا دكي الريس! اسألني أي شيء وأنا أرد عليك 👑'
          : 'Hey, I\'m Doki the Boss! Ask me anything and I\'ll answer 👑',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    const history: Msg[] = [...messages, { role: 'user', content: trimmed }]
    setMessages(history)
    setInput('')
    setLoading(true)
    const res = await apiClient.post<{ reply: string }>('/api/chat', {
      messages: history,
    })
    setLoading(false)
    setMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        content: res.success ? res.data.reply : t.accessDenied,
      },
    ])
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#121317]/80">
      <header className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500/15 text-yellow-400">
          <Sparkles className="h-5 w-5" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-green-500 animate-mission-pulse" />
        </div>
        <div>
          <h2 className="font-black italic uppercase tracking-wide text-yellow-400">
            دكي الريس
          </h2>
          <p className="text-xs text-gray-500">
            {t.online} · {t.comms}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-yellow-500 text-black'
                  : 'border border-white/10 bg-white/5 text-gray-200'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-mission-pulse" />
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-mission-pulse" style={{ animationDelay: '0.2s' }} />
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-mission-pulse" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-white/10 p-4">
        {messages.length <= 1 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {starters[locale].map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:border-yellow-500/60 hover:text-yellow-400"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(input)
              }
            }}
            placeholder={t.accessCodePlaceholder}
            className="max-h-32 min-h-12 flex-1 rounded-2xl border-white/10 bg-black/40 text-sm text-white"
          />
          <Button
            onClick={() => send(input)}
            disabled={loading || !input.trim()}
            className="h-12 w-12 rounded-2xl bg-yellow-500 text-black hover:bg-yellow-400 disabled:opacity-50"
            aria-label="send"
          >
            <Send className="h-5 w-5 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    </section>
  )
}
