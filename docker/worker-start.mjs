#!/usr/bin/env node
// Starts SpikeCut's background services inside the worker image.
//   SERVICES="worker monitor live"   default: all three; e.g. SERVICES=worker runs only the clip worker
// If any service exits, the others are stopped and this exits non-zero so the host restarts the container.
import { spawn } from 'node:child_process'
import { accessSync, constants, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const log = (...a) => console.log('[start]', ...a)
const fail = (message, code = 64) => {
  console.error('[start]', message)
  process.exit(code)
}

const appDir = process.env.APP_DIR || '/app'
const webDir = join(appDir, 'apps/web')
const entries = { worker: 'server/worker/index.ts', monitor: 'server/monitor.ts', live: 'server/live/index.ts' }

const services = (process.env.SERVICES || 'worker monitor live').split(/[\s,]+/).filter(Boolean)
const unknown = services.filter((s) => !entries[s])
if (unknown.length) fail(`unknown service ${unknown.join(', ')} — use worker, monitor and/or live`)
if (!services.length) fail('SERVICES is empty')

if (!(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) || !process.env.SUPABASE_SECRET_KEY) {
  fail('set SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SECRET_KEY')
}

const env = { ...process.env }
// A logged-in browser doesn't exist on a server.
delete env.YTDLP_COOKIES_FROM_BROWSER
// Hosts take secrets as env vars, not files: YTDLP_COOKIES_B64 is a base64'd cookies.txt export.
// yt-dlp rewrites the file as it goes, so it's written somewhere writable.
if (env.YTDLP_COOKIES_B64) {
  env.YTDLP_COOKIES = join(tmpdir(), 'yt-dlp-cookies.txt')
  writeFileSync(env.YTDLP_COOKIES, Buffer.from(env.YTDLP_COOKIES_B64, 'base64'), { mode: 0o600 })
  delete env.YTDLP_COOKIES_B64
}
// Some hosts (Railway) mount volumes owned by root; fall back to the container's own disk rather than crash.
env.MEDIA_CACHE_DIR ||= '/data/media'
try {
  mkdirSync(env.MEDIA_CACHE_DIR, { recursive: true })
  accessSync(env.MEDIA_CACHE_DIR, constants.W_OK)
} catch {
  const fallback = join(tmpdir(), 'spikecut-media')
  console.warn(`[start] can't write to ${env.MEDIA_CACHE_DIR} — using ${fallback} instead (lost on restart)`)
  env.MEDIA_CACHE_DIR = fallback
  mkdirSync(fallback, { recursive: true })
}

const tsx = join(appDir, 'node_modules/.bin/tsx')
const children = new Map()
let stopping = false

function stopAll(exitCode) {
  if (stopping) return
  stopping = true
  // SIGINT lets the live recorder close its ffmpeg sessions cleanly; the others just exit.
  for (const child of children.values()) child.kill('SIGINT')
  const force = setTimeout(() => {
    for (const child of children.values()) child.kill('SIGKILL')
  }, 10_000)
  force.unref()
  const done = () => {
    if (children.size === 0) process.exit(exitCode)
  }
  for (const child of children.values()) child.once('exit', done)
  done()
}

for (const name of services) {
  log(name)
  const child = spawn(tsx, [entries[name]], { cwd: webDir, env, stdio: 'inherit' })
  children.set(name, child)
  child.on('error', (e) => {
    console.error(`[start] ${name} failed to start: ${e.message}`)
    children.delete(name)
    stopAll(1)
  })
  child.on('exit', (code, signal) => {
    children.delete(name)
    if (stopping) return
    console.error(`[start] ${name} exited (${signal ?? code}) — stopping the rest so the container restarts`)
    stopAll(1)
  })
}

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    log(`${signal} — shutting down`)
    stopAll(0)
  })
}
