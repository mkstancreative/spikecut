/**
 * Background watcher: every MONITOR_INTERVAL_SECONDS, checks every active creator in a
 * workspace with a live plan. Runs locally via `npm run dev`; in production it moves to the worker host.
 */
import { refreshCreators, type CreatorRow } from './creators.js'
import { getEntitlements } from './entitlements.js'
import { enabledPlatforms } from './platforms/index.js'
import { supabaseAdmin } from './supabase.js'

const intervalMs = Math.max(30, Number(process.env.MONITOR_INTERVAL_SECONDS ?? 60)) * 1000

// Instagram has no live status to catch, and lookups can share one account's rate limit, so check it less often.
const SLOW_PLATFORMS: Partial<Record<string, number>> = { instagram: 10 * 60 * 1000 }
const isDue = (c: { platform: string; last_checked_at: string | null }, now: number) => {
  const every = SLOW_PLATFORMS[c.platform]
  return !every || !c.last_checked_at || now - new Date(c.last_checked_at).getTime() >= every - 5_000
}

async function tick() {
  const platforms = enabledPlatforms()
  if (!platforms.length) return console.log('[monitor] no platforms configured — add YOUTUBE_API_KEY or Twitch keys')

  const { data, error } = await supabaseAdmin()
    .from('creators')
    .select('id, workspace_id, platform, channel_id, display_name, last_checked_at')
    .eq('active', true)
    .in('platform', platforms)
  if (error) return console.error('[monitor] load creators:', error.message)

  // Skip workspaces whose plan/Day Pass has lapsed — no free monitoring.
  const workspaces = [...new Set(data.map((c) => c.workspace_id))]
  const paid = new Set<string>()
  await Promise.all(
    workspaces.map(async (ws) => {
      const ent = await getEntitlements(ws).catch(() => null)
      if (ent && ent.planId !== 'free') paid.add(ws)
    }),
  )
  const now = Date.now()
  const due = data
    .filter((c) => paid.has(c.workspace_id) && isDue(c, now))
    .map(({ last_checked_at: _checked, ...c }) => c as CreatorRow)
  if (!due.length) return

  const started = Date.now()
  await refreshCreators(due)
  console.log(`[monitor] checked ${due.length} creator(s) in ${Date.now() - started}ms`)
}

async function loop() {
  try {
    await tick()
  } catch (e) {
    console.error('[monitor] tick failed:', e)
  }
  setTimeout(loop, intervalMs)
}

console.log(`[monitor] watching every ${intervalMs / 1000}s`)
loop()
