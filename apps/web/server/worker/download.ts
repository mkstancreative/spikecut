import { readFile, stat } from 'node:fs/promises'
import { supabaseAdmin } from '../supabase.js'

/** HD downloads stay in storage this long; asking again after that fetches the video afresh. */
export const DOWNLOAD_TTL_MS = 24 * 60 * 60 * 1000
/** The clips bucket's own per-file limit. */
const MAX_BYTES = 2 * 1024 * 1024 * 1024

export const downloadPath = (workspaceId: string, streamId: string) => `${workspaceId}/downloads/${streamId}.mp4`

/**
 * A safe "Title.mp4" for the browser's Save dialog. Plain ASCII only: Supabase encodes the name a second time,
 * so accents become plain letters and emoji are dropped rather than showing up as %F0%9F….
 */
export function downloadFilename(title: string | null) {
  const base = [...(title ?? '').normalize('NFKD')]
    .map((ch) => {
      const code = ch.charCodeAt(0)
      if (code < 32 || code > 126 || '\\/:*?"<>|%'.includes(ch)) return code >= 0x300 && code <= 0x36f ? '' : ' '
      return ch
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
  return `${base || 'video'}.mp4`
}

export async function uploadDownload(file: string, path: string) {
  const { size } = await stat(file)
  if (size > MAX_BYTES) throw new Error('This video is over 2 GB in HD — too large to download here')
  const { error } = await supabaseAdmin().storage.from('clips').upload(path, await readFile(file), { contentType: 'video/mp4', upsert: true })
  if (error) throw new Error(`Couldn't store the download: ${error.message}`)
}

/** Remove HD downloads older than DOWNLOAD_TTL_MS. */
export async function sweepDownloads() {
  const db = supabaseAdmin()
  const cutoff = Date.now() - DOWNLOAD_TTL_MS
  const { data: folders } = await db.storage.from('clips').list('', { limit: 1000 })
  for (const folder of folders ?? []) {
    if (folder.id) continue // a file, not a workspace folder
    const prefix = `${folder.name}/downloads`
    const { data: files } = await db.storage.from('clips').list(prefix, { limit: 1000 })
    const old = (files ?? [])
      .filter((f) => f.id && new Date(f.updated_at ?? f.created_at ?? 0).getTime() < cutoff)
      .map((f) => `${prefix}/${f.name}`)
    if (old.length) {
      await db.storage.from('clips').remove(old)
      console.log(`[download] removed ${old.length} expired download(s) in ${folder.name}`)
    }
  }
}
