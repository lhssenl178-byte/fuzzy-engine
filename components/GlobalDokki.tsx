'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageSquare, Send, Sparkles, X } from 'lucide-react'

import { useLanguage } from '@/lib/language-store'
import { apiClient } from '@/lib/request'

type Msg = { role: 'user' | 'assistant'; content: string }

export function GlobalDokki() {
  const locale = useLanguage((s) => s.locale)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content:
        locale === 'ar'
          ? 'يا هلا، أنا دكي الريس! معك في كل صفحة 👑 اسألني أي شيء.'
          : "Hey, I'm Doki the Boss! I'm with you on every page 👑 Ask me anything.",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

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
        content: res.success ? res.data.reply : 'حصل شيء، جرب ثانية يا ريس.',
      },
    ])
  }

  return (
    <div className="fixed bottom-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6 rtl:sm:right-auto rtl:sm:left-6">
      {open && (
        <div className="flex h-[26rem] w-[min(92vw,22rem)] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0f1014]/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
          <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-yellow-500/15 text-yellow-400">
                <Sparkles className="h-5 w-5" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-green-500 animate-mission-pulse" />
              </div>
              <div>
                <h2 className="font-black italic uppercase tracking-wide text-yellow-400">
                  دكي الريس
                </h2>
                <p className="text-[11px] text-gray-500">
                  {locale === 'ar' ? 'متصل · معك أينما كنت' : 'Online · with you everywhere'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-gray-500 transition-colors hover:text-yellow-400"
              aria-label="close"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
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

          <div className="border-t border-white/10 p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send(input)
                  }
                }}
                rows={1}
                placeholder={
                  locale === 'ar' ? 'اكتب رسالتك...' : 'Type your message...'
                }
                className="max-h-28 min-h-10 flex-1 resize-none rounded-2xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-yellow-500/60 focus:outline-none"
              />
              <button
                onClick={() => send(input)}
                disabled={loading || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-yellow-500 text-black transition-colors hover:bg-yellow-400 disabled:opacity-50"
                aria-label="send"
              >
                <Send className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="group flex h-14 items-center gap-2 rounded-full border border-yellow-500/40 bg-yellow-500 px-5 text-black shadow-lg shadow-black/40 transition-transform hover:scale-105"
        aria-label="دكي الريس"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageSquare className="h-5 w-5 rtl:rotate-180" />
        )}
        <span className="text-sm font-bold">
          {open ? (locale === 'ar' ? 'إغلاق' : 'Close') : (locale === 'ar' ? 'دكي الريس' : 'Doki')}
        </span>
      </button>
    </div>
  )
}
