/**
 * Moment previews: a small 360p MP4 of each found moment plus PREVIEW_PAD seconds either side, so people can
 * watch it and trim the start/end before spending a credit on the full render. Stored privately in the clips
 * bucket at <workspace_id>/previews/<moment_id>.mp4; the window it covers is kept in moment.signals.preview.
 */
import { readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { supabaseAdmin } from '../supabase.js'
import { tools } from './config.js'
import { run } from './exec.js'
import type { Word } from './media.js'

export const PREVIEW_PAD = 15 // seconds of extra footage before and after the moment
export type Preview = { path: string; start: number; end: number } // start/end: absolute source seconds
type WordTuple = [number, number, string]

export const previewPath = (workspaceId: string, momentId: string) => `${workspaceId}/previews/${momentId}.mp4`

/** The stretch of source a preview covers: the moment plus padding, kept inside [min, max]. */
export function previewWindow(start: number, end: number, min: number, max: number) {
  return { start: +Math.max(min, start - PREVIEW_PAD).toFixed(2), end: +Math.min(max, end + PREVIEW_PAD).toFixed(2) }
}

/** Word timings across the whole preview window, so captions still work if the moment is trimmed wider. */
export function wordsBetween(words: Word[], from: number, to: number): WordTuple[] {
  return words.filter((w) => w.end > from && w.start < to).map((w) => [+w.start.toFixed(2), +w.end.toFixed(2), w.text])
}

/**
 * Cut [from, to] of `source` (times relative to that file) to a small MP4 and upload it.
 * Returns false instead of throwing: a moment without a preview can still be rendered.
 */
export async function makePreview(source: string, from: number, to: number, workDir: string, path: string): Promise<boolean> {
  const out = join(workDir, `preview-${path.split('/').pop()}`)
  try {
    await run(tools.ffmpeg, [
      '-y', '-v', 'error',
      '-ss', String(Math.max(0, from)), '-t', String(Math.max(1, to - from)), '-i', source,
      // Short side 360 px, whatever the orientation.
      '-vf', "scale='if(gt(iw,ih),-2,360)':'if(gt(iw,ih),360,-2)',fps=30",
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '64k', '-ac', '2',
      '-movflags', '+faststart',
      out,
    ])
    const { error } = await supabaseAdmin().storage.from('clips').upload(path, await readFile(out), { contentType: 'video/mp4', upsert: true })
    await rm(out, { force: true })
    if (error) throw error
    return true
  } catch (e) {
    console.error('[preview]', path, (e as Error).message)
    return false
  }
}

/** Delete the preview files of these moments (rows with signals.preview.path). Never throws. */
export async function removePreviews(moments: { signals?: unknown }[]) {
  const paths = moments.map((m) => (m.signals as { preview?: Preview } | null)?.preview?.path).filter(Boolean) as string[]
  if (!paths.length) return
  const { error } = await supabaseAdmin().storage.from('clips').remove(paths)
  if (error) console.error('[preview] remove:', error.message)
}

/**
 * Previews whose moment no longer exists (deleted creator, video or workspace — the rows cascade away but files
 * don't). Runs occasionally from the worker loop.
 */
export async function sweepOrphanPreviews() {
  const db = supabaseAdmin()
  const { data: folders } = await db.storage.from('clips').list('', { limit: 1000 })
  for (const folder of folders ?? []) {
    if (folder.id) continue // a file, not a workspace folder
    const prefix = `${folder.name}/previews`
    const { data: files } = await db.storage.from('clips').list(prefix, { limit: 1000 })
    const ids = (files ?? []).map((f) => f.name.replace(/\.mp4$/, '')).filter((id) => /^[0-9a-f-]{36}$/.test(id))
    if (!ids.length) continue
    const { data: alive } = await db.from('moments').select('id').in('id', ids)
    const keep = new Set((alive ?? []).map((m) => m.id))
    const orphans = ids.filter((id) => !keep.has(id)).map((id) => `${prefix}/${id}.mp4`)
    if (orphans.length) {
      await db.storage.from('clips').remove(orphans)
      console.log(`[preview] removed ${orphans.length} orphaned preview(s) in ${folder.name}`)
    }
  }
}
