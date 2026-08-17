import 'server-only'

import { NextResponse } from 'next/server'

import type { ApiSuccess } from '@/lib/api-response'
import { AppError } from '@/lib/errors'
import { handleApiError } from '@/lib/api-error-response'

type ChannelOut = {
  id: string
  name: string
  src: string
  meta: string
}

function parseM3u(text: string): ChannelOut[] {
  const lines = text.split(/\r?\n/)
  const out: ChannelOut[] = []
  let pending: string | null = null
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.startsWith('#EXTINF')) {
      pending = line
    } else if (line && !line.startsWith('#')) {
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
      out.push({ id: `m3u-${out.length}`, name, src: url, meta: 'IPTV' })
      pending = null
    }
  }
  return out
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { url?: unknown } | null
    const url = body?.url
    if (typeof url !== 'string' || url.trim().length === 0) {
      throw new AppError('Playlist URL is required', 400, 'MISSING_URL')
    }
    const target = url.trim()
    if (!/^https?:\/\//i.test(target)) {
      throw new AppError('Only http(s) URLs are supported', 400, 'BAD_URL')
    }

    const res = await fetch(target, {
      headers: { 'user-agent': 'Mozilla/5.0 (Mission2026 TV)', accept: '*/*' },
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) {
      throw new AppError('Failed to fetch the playlist', res.status, 'FETCH_FAILED')
    }
    const text = await res.text()
    if (text.length > 2_000_000) {
      throw new AppError('Playlist is too large', 400, 'TOO_LARGE')
    }

    const channels = parseM3u(text)
    if (channels.length === 0) {
      throw new AppError('No valid channels found in the playlist', 400, 'NO_CHANNELS')
    }

    const payload: ApiSuccess<{ channels: ChannelOut[] }> = {
      success: true,
      data: { channels },
    }
    return NextResponse.json(payload, { status: 200 })
  } catch (error) {
    return handleApiError(error)
  }
}
