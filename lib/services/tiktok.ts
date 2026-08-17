import 'server-only'

import { eq } from 'drizzle-orm'

import { db } from '@/db'
import { tiktokConnections } from '@/db/schemas/tiktok'
import { AppError } from '@/lib/errors'

const AUTH_URL = 'https://www.tiktok.com/v2/auth/authorize/'
const TOKEN_URL = 'https://open.tiktokapis.com/v2/oauth/token/'
const VIDEO_INIT_URL = 'https://open.tiktokapis.com/v2/post/publish/video/init/'
const VIDEO_PUBLISH_URL =
  'https://open.tiktokapis.com/v2/post/publish/video/publish/'

// Scopes required for posting videos and replying to comments.
export const TIKTOK_SCOPES = [
  'user.info.basic',
  'video.publish',
  'video.upload',
  'comment.list',
  'comment.create',
].join(',')

type Credentials = {
  clientKey: string
  clientSecret: string
  redirectUri: string
}

async function loadCredentials(): Promise<Credentials> {
  const row = await db
    .select()
    .from(tiktokConnections)
    .where(eq(tiktokConnections.id, 'default'))
    .limit(1)
  if (row.length === 0) {
    throw new AppError(
      'TikTok not configured. Add your Client Key and Client Secret first.',
      400,
      'TIKTOK_NOT_CONFIGURED'
    )
  }
  const c = row[0]
  return {
    clientKey: c.clientKey,
    clientSecret: c.clientSecret,
    redirectUri: `${process.env.APP_URL ?? 'http://localhost:13000'}/api/tiktok/callback`,
  }
}

export async function saveConfig(
  clientKey: string,
  clientSecret: string,
  handle?: string
) {
  if (!clientKey || !clientSecret) {
    throw new AppError('Client Key and Client Secret are required', 400, 'MISSING')
  }
  await db
    .insert(tiktokConnections)
    .values({
      id: 'default',
      clientKey,
      clientSecret,
      handle: handle?.trim() || null,
      connected: 'false',
    })
    .onConflictDoUpdate({
      target: tiktokConnections.id,
      set: {
        clientKey,
        clientSecret,
        ...(handle ? { handle: handle.trim() } : {}),
        updatedAt: new Date(),
      },
    })
  return { configured: true }
}

export async function getAuthUrl(): Promise<string> {
  const creds = await loadCredentials()
  const params = new URLSearchParams({
    client_key: creds.clientKey,
    response_type: 'code',
    scope: TIKTOK_SCOPES,
    redirect_uri: creds.redirectUri,
    state: 'mission-2026',
  })
  return `${AUTH_URL}?${params.toString()}`
}

export async function exchangeCode(code: string) {
  const creds = await loadCredentials()
  const body = new URLSearchParams({
    client_key: creds.clientKey,
    client_secret: creds.clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: creds.redirectUri,
  })

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })
  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string
    refresh_token?: string
    open_id?: string
    scope?: string
    error?: string
    error_description?: string
  }

  if (!res.ok || !data.access_token) {
    throw new AppError(
      data.error_description ?? data.error ?? 'OAuth exchange failed',
      401,
      'OAUTH_FAILED'
    )
  }

  await db
    .update(tiktokConnections)
    .set({
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? null,
      openId: data.open_id ?? null,
      scopes: data.scope ?? TIKTOK_SCOPES,
      connected: 'true',
      updatedAt: new Date(),
    })
    .where(eq(tiktokConnections.id, 'default'))

  return { connected: true, openId: data.open_id ?? null }
}

export async function getStatus() {
  const row = await db
    .select({
      clientKey: tiktokConnections.clientKey,
      connected: tiktokConnections.connected,
      openId: tiktokConnections.openId,
      scopes: tiktokConnections.scopes,
      handle: tiktokConnections.handle,
      updatedAt: tiktokConnections.updatedAt,
    })
    .from(tiktokConnections)
    .where(eq(tiktokConnections.id, 'default'))
    .limit(1)
  if (row.length === 0) {
    return { configured: false, connected: false, hasOpenId: false, handle: null }
  }
  return {
    configured: true,
    connected: row[0].connected === 'true',
    hasOpenId: Boolean(row[0].openId),
    handle: row[0].handle,
  }
}

async function getToken(): Promise<string> {
  const row = await db
    .select({ accessToken: tiktokConnections.accessToken })
    .from(tiktokConnections)
    .where(eq(tiktokConnections.id, 'default'))
    .limit(1)
  const token = row[0]?.accessToken
  if (!token) {
    throw new AppError(
      'TikTok account not connected. Authorize the app first.',
      401,
      'NOT_CONNECTED'
    )
  }
  return token
}

/**
 * Initialize a video post, upload the bytes, then publish. Returns the publish
 * API error if TikTok reports one (e.g. posting disabled for the account).
 */
export async function publishVideo(title: string, videoUrl: string) {
  const token = await getToken()

  // 1. Init
  const initRes = await fetch(VIDEO_INIT_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      post_info: { title, privacy_level: 'SELF_ONLY' },
      source_info: { source: 'PULL_FROM_URL', video_url: videoUrl },
    }),
  })
  const initData = (await initRes.json().catch(() => ({}))) as {
    data?: { publish_id?: string; upload_url?: string }
    error?: { code?: string; message?: string }
  }

  if (!initRes.ok || initData.error) {
    throw new AppError(
      `Init failed: ${initData.error?.message ?? 'unknown'}`,
      502,
      'TIKTOK_INIT'
    )
  }

  const publishId = initData.data?.publish_id
  const uploadUrl = initData.data?.upload_url

  // 2. Upload the video bytes pulled from the source URL.
  if (uploadUrl) {
    const fileRes = await fetch(videoUrl)
    if (!fileRes.ok) throw new AppError('Could not fetch source video', 502, 'FETCH')
    const buffer = await fileRes.arrayBuffer()
    await fetch(uploadUrl, {
      method: 'PUT',
      body: buffer,
      headers: { 'Content-Type': 'video/mp4' },
    })
  }

  if (!publishId) {
    throw new AppError('No publish_id returned from TikTok', 502, 'TIKTOK_INIT')
  }

  // 3. Publish
  const pubRes = await fetch(VIDEO_PUBLISH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ publish_id: publishId }),
  })
  const pubData = (await pubRes.json().catch(() => ({}))) as {
    data?: { publish_id?: string }
    error?: { code?: string; message?: string }
  }

  if (!pubRes.ok || pubData.error) {
    throw new AppError(
      `Publish failed: ${pubData.error?.message ?? 'unknown'}. TikTok may require the Content Posting API to be enabled for your account.`,
      502,
      'TIKTOK_PUBLISH'
    )
  }

  return {
    published: true,
    publishId: pubData.data?.publish_id ?? publishId,
  }
}

const REPLY_URL = 'https://open.tiktokapis.com/v2/comment/reply/post/'

/**
 * Reply to a comment on the user's videos. Used for auto-reply mode.
 */
export async function replyToComment(commentId: string, text: string) {
  const token = await getToken()

  const res = await fetch(REPLY_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ comment_id: commentId, reply_text: text }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    data?: { comment_id?: string }
    error?: { code?: string; message?: string }
  }

  if (!res.ok || data.error) {
    throw new AppError(
      `Reply failed: ${data.error?.message ?? 'unknown'}`,
      502,
      'TIKTOK_REPLY'
    )
  }

  return { commentId: data.data?.comment_id ?? commentId }
}
