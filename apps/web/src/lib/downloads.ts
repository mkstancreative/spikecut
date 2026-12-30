import { useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'

type DownloadStatus = { status: 'queued' | 'running' | 'done' | 'failed'; progress: number; message: string | null; url?: string; jobId?: string }

const POLL_MS = 1500

/** Hand a signed link (served as an attachment) to the browser's own downloader. */
function saveFile(url: string) {
  const a = document.createElement('a')
  a.href = url
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/**
 * Download a library video in HD. Your own uploads save straight away; a creator's video is fetched by the
 * worker first, so this polls until it's ready and then saves it.
 */
export function useVideoDownload(streamId: string) {
  const [working, setWorking] = useState(false)
  const [status, setStatus] = useState<DownloadStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  async function start() {
    setWorking(true)
    setError(null)
    setStatus(null)
    try {
      let d = await api<DownloadStatus>(`/streams/${streamId}/download`, { method: 'POST' })
      while (alive.current && d.status !== 'done' && d.status !== 'failed' && d.jobId) {
        setStatus(d)
        await new Promise((r) => setTimeout(r, POLL_MS))
        d = await api<DownloadStatus>(`/downloads/${d.jobId}`)
      }
      if (!alive.current) return
      if (d.status === 'done' && d.url) saveFile(d.url)
      else setError(d.message ?? 'The download failed — try again')
    } catch (e) {
      if (alive.current) setError((e as Error).message)
    } finally {
      if (alive.current) {
        setWorking(false)
        setStatus(null)
      }
    }
  }

  return {
    start: () => void start(),
    working,
    progress: status?.status === 'running' ? status.progress : null,
    message: status?.message ?? null,
    error,
  }
}
