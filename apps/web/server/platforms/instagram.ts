import { decrypt } from '../social/crypto.js'
import { supabaseAdmin } from '../supabase.js'
import { PlatformError, type ResolvedChannel, type StreamSnapshot } from './types.js'

/**
 * Instagram creators are read through Business Discovery, which needs the token of *some* Instagram professional
 * account. We use the workspace's own connected account when it has one; otherwise SpikeCut's lookup account —
 * an Instagram account the operator connected in SpikeCut and named in INSTAGRAM_LOOKUP_ACCOUNT — so users can
 * watch Instagram creators without connecting any social account. Only business/creator profiles can be looked up.
 */

const version = () => process.env.META_GRAPH_VERSION?.trim() || 'v23.0'

export function parseInstagram(input: string): string | null {
  const raw = input.trim()
  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
    if (!/(^|\.)instagram\.com$/.test(url.hostname)) return null
    const user = url.pathname.split('/').filter(Boolean)[0]
    return user && /^[\w.]{1,30}$/.test(user) && !['p', 'reel', 'reels', 'stories', 'explore'].includes(user) ? user.toLowerCase() : null
  } catch {
    return null
  }
}

/** INSTAGRAM_LOOKUP_ACCOUNT: the @username (or Instagram account id) of SpikeCut's own lookup account. */
const lookupAccountName = () => process.env.INSTAGRAM_LOOKUP_ACCOUNT?.trim().replace(/^@/, '').toLowerCase() || null

type AccountRow = { external_id: string; access_token_enc: string | null }

async function activeInstagram(filter: { workspaceId?: string; name?: string }): Promise<AccountRow | null> {
  let q = supabaseAdmin().from('social_accounts').select('external_id, access_token_enc').eq('platform', 'instagram').eq('status', 'active')
  if (filter.workspaceId) q = q.eq('workspace_id', filter.workspaceId)
  if (filter.name) q = /^\d+$/.test(filter.name) ? q.eq('external_id', filter.name) : q.ilike('handle', `@${filter.name}`)
  const { data, error } = await q.order('updated_at', { ascending: false }).limit(1).maybeSingle()
  if (error) throw error
  return data
}

async function lookupAccount(workspaceId: string) {
  // The workspace's own account first (spreads Instagram's rate limits), then SpikeCut's lookup account.
  const own = await activeInstagram({ workspaceId })
  const ownToken = await decrypt(own?.access_token_enc)
  if (own && ownToken) return { igId: own.external_id, token: ownToken }

  const name = lookupAccountName()
  const shared = name ? await activeInstagram({ name }) : null
  const sharedToken = await decrypt(shared?.access_token_enc)
  if (shared && sharedToken) return { igId: shared.external_id, token: sharedToken }

  if (name) console.error(`[instagram] lookup account @${name} isn't connected (or needs reconnecting) — connect it on the Accounts page`)
  throw new PlatformError(
    name
      ? 'Instagram creators are temporarily unavailable — please try again later'
      : 'Watching Instagram creators isn’t switched on yet. You can connect your own Instagram professional account on the Accounts page to use it now.',
  )
}

type Media = {
  id: string
  caption?: string
  media_type: string
  media_product_type?: string
  permalink: string
  thumbnail_url?: string
  timestamp: string
}
type Profile = { username: string; name?: string; profile_picture_url?: string; media?: { data: Media[] } }

async function discover(workspaceId: string, username: string, limit: number): Promise<Profile> {
  const { igId, token } = await lookupAccount(workspaceId)
  const fields = `business_discovery.username(${username}){username,name,profile_picture_url,media.limit(${limit}){id,caption,media_type,media_product_type,permalink,thumbnail_url,timestamp}}`
  const res = await fetch(`https://graph.facebook.com/${version()}/${igId}?${new URLSearchParams({ fields, access_token: token })}`)
  const json = await res.json()
  if (!res.ok || json.error) {
    const e = json.error ?? {}
    if (e.code === 10 || e.code === 200) {
      throw new PlatformError('Instagram: SpikeCut needs the instagram_manage_insights permission — add it in Meta and reconnect Instagram')
    }
    if (e.code === 110 || e.error_subcode === 2207013) throw new PlatformError(`Instagram: @${username} isn’t a public business or creator account`)
    throw new PlatformError(`Instagram: ${e.error_user_msg ?? e.message ?? res.statusText}`)
  }
  return json.business_discovery as Profile
}

export async function resolveInstagram(input: string, workspaceId: string): Promise<ResolvedChannel> {
  const username = parseInstagram(input)
  if (!username) throw new PlatformError('That doesn’t look like an Instagram profile link — e.g. instagram.com/creator')
  const p = await discover(workspaceId, username, 1)
  return {
    platform: 'instagram',
    channelId: p.username.toLowerCase(),
    handle: `@${p.username}`,
    displayName: p.name || `@${p.username}`,
    avatarUrl: p.profile_picture_url ?? null,
    channelUrl: `https://www.instagram.com/${p.username}/`,
  }
}

/** Latest videos/Reels for each username, looked up with this workspace's connected account. */
export async function fetchInstagram(usernames: string[], workspaceId: string, perChannel = 12): Promise<Map<string, StreamSnapshot[]>> {
  const result = new Map<string, StreamSnapshot[]>()
  for (const username of usernames) {
    const p = await discover(workspaceId, username, perChannel)
    result.set(
      username,
      (p.media?.data ?? [])
        .filter((m) => m.media_type === 'VIDEO')
        .map((m) => ({
          externalId: m.id,
          kind: 'upload',
          status: 'available',
          title: m.caption?.split('\n')[0].slice(0, 200) || null,
          thumbnailUrl: m.thumbnail_url ?? null,
          url: m.permalink,
          viewerCount: null,
          durationSeconds: null,
          startedAt: null,
          endedAt: null,
          publishedAt: m.timestamp,
        })),
    )
  }
  return result
}
