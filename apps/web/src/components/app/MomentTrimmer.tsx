import { LoaderCircle, Pause, Play, RotateCcw, Wand2 } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Alert } from '@/components/ui/Field'
import { formatTimestamp, useClipActions, useSignedUrl, type Moment } from '@/lib/clips'
import { cn } from '@/lib/cn'
import { TRIM_MAX_SECONDS, TRIM_MIN_SECONDS } from '@/lib/trim'

const round = (n: number) => Math.round(n * 10) / 10
const formatPrecise = (secs: number) => {
  const tenths = Math.round(secs * 10)
  return `${formatTimestamp(Math.floor(tenths / 10))}.${tenths % 10}`
}

/**
 * Watch a moment's preview (the moment plus some footage either side) and drag its start/end.
 * Saving is free; the credit is only spent when the clip is made.
 */
export function MomentTrimmer({
  moment,
  onMakeClip,
  making,
  canMake,
}: {
  moment: Moment
  onMakeClip: () => void
  making: boolean
  canMake: boolean
}) {
  const preview = moment.signals.preview!
  const url = useSignedUrl(preview.path)
  const { trim } = useClipActions()
  const video = useRef<HTMLVideoElement>(null)
  const track = useRef<HTMLDivElement>(null)

  const saved = { start: Number(moment.start_seconds), end: Number(moment.end_seconds) }
  const original = moment.signals.original ?? saved
  const [range, setRange] = useState(saved)
  const [now, setNow] = useState(saved.start)
  const [playing, setPlaying] = useState(false)
  const [playingSelection, setPlayingSelection] = useState(false)
  const [error, setError] = useState('')
  const [landscape, setLandscape] = useState(false)

  // A save (or another member's) updates the moment — follow it.
  const savedKey = `${saved.start}-${saved.end}`
  const [followed, setFollowed] = useState(savedKey)
  if (followed !== savedKey) {
    setFollowed(savedKey)
    setRange(saved)
  }

  const span = preview.end - preview.start
  const pct = (t: number) => `${((t - preview.start) / span) * 100}%`
  const length = range.end - range.start
  const dirty = Math.abs(range.start - saved.start) > 0.05 || Math.abs(range.end - saved.end) > 0.05
  const isOriginal = Math.abs(range.start - original.start) < 0.05 && Math.abs(range.end - original.end) < 0.05

  const seek = (t: number) => {
    const v = video.current
    if (v) v.currentTime = Math.min(Math.max(0, t - preview.start), span)
    setNow(t)
  }

  // Keep a handle inside the preview and the clip within the allowed length.
  const setStart = (t: number) =>
    setRange((r) => ({ ...r, start: round(Math.min(Math.max(t, preview.start, r.end - TRIM_MAX_SECONDS), r.end - TRIM_MIN_SECONDS)) }))
  const setEnd = (t: number) =>
    setRange((r) => ({ ...r, end: round(Math.max(Math.min(t, preview.end, r.start + TRIM_MAX_SECONDS), r.start + TRIM_MIN_SECONDS)) }))

  const timeAt = (clientX: number) => {
    const box = track.current!.getBoundingClientRect()
    return preview.start + Math.min(1, Math.max(0, (clientX - box.left) / box.width)) * span
  }

  function dragHandle(which: 'start' | 'end') {
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        e.preventDefault()
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        video.current?.pause()
      },
      onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const t = timeAt(e.clientX)
        if (which === 'start') setStart(t)
        else setEnd(t)
        seek(t) // show the frame under the handle
      },
      onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
        const step = e.shiftKey ? 2 : 0.5
        const delta = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
        if (!delta) return
        e.preventDefault()
        const t = (which === 'start' ? range.start : range.end) + delta
        if (which === 'start') setStart(t)
        else setEnd(t)
        seek(t)
      },
    }
  }

  function togglePlay() {
    const v = video.current
    if (!v) return
    if (v.paused) void v.play()
    else v.pause()
    setPlayingSelection(false)
  }

  function playSelection() {
    const v = video.current
    if (!v) return
    seek(range.start)
    setPlayingSelection(true)
    void v.play()
  }

  async function save() {
    setError('')
    try {
      await trim.mutateAsync({ momentId: moment.id, start: range.start, end: range.end })
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div
      className={cn(
        'mt-3 grid gap-4 rounded-xl border border-white/8 bg-ink-900 p-3 sm:p-4',
        landscape ? 'lg:grid-cols-[minmax(0,360px)_1fr]' : 'sm:grid-cols-[minmax(0,200px)_1fr]',
      )}
    >
      <div
        className={cn(
          'relative mx-auto w-full overflow-hidden rounded-lg bg-black sm:mx-0',
          landscape ? 'aspect-video max-w-[360px]' : 'aspect-[9/16] max-w-[200px]',
        )}
      >
        {url.data ? (
          <video
            ref={video}
            src={url.data}
            playsInline
            preload="metadata"
            className="size-full object-contain"
            onLoadedMetadata={(e) => {
              setLandscape(e.currentTarget.videoWidth > e.currentTarget.videoHeight)
              seek(range.start)
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => {
              const t = preview.start + e.currentTarget.currentTime
              setNow(t)
              if (playingSelection && t >= range.end) {
                e.currentTarget.pause()
                setPlayingSelection(false)
              }
            }}
            onClick={togglePlay}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-ink-500">
            {url.isError ? 'Preview unavailable' : <LoaderCircle className="size-5 animate-spin" />}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <div className="flex items-baseline justify-between font-mono text-xs text-ink-400">
            <span>
              <span className="text-ink-100">{formatPrecise(range.start)}</span> – <span className="text-ink-100">{formatPrecise(range.end)}</span>
            </span>
            <span className={cn(length > 60 ? 'text-signal' : 'text-ink-300')}>{length.toFixed(1)}s</span>
          </div>

          {/* Trim bar: the whole preview, the kept stretch highlighted, a handle at each end. */}
          <div
            ref={track}
            className="relative mt-3 h-10 cursor-pointer touch-none rounded-lg bg-ink-800"
            onPointerDown={(e) => seek(timeAt(e.clientX))}
          >
            <div className="absolute inset-y-0 rounded-lg bg-spike/20 ring-1 ring-spike/60" style={{ left: pct(range.start), right: `calc(100% - ${pct(range.end)})` }} />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-ink-100" style={{ left: pct(now) }} />
            {(['start', 'end'] as const).map((which) => {
              const value = which === 'start' ? range.start : range.end
              return (
                <button
                  key={which}
                  type="button"
                  role="slider"
                  aria-label={which === 'start' ? 'Clip start' : 'Clip end'}
                  aria-valuemin={round(preview.start)}
                  aria-valuemax={round(preview.end)}
                  aria-valuenow={value}
                  aria-valuetext={formatPrecise(value)}
                  className="absolute inset-y-0 z-10 flex w-6 -translate-x-1/2 cursor-ew-resize touch-none items-center justify-center focus-visible:outline-none [&:focus-visible>span]:ring-2 [&:focus-visible>span]:ring-spike"
                  style={{ left: pct(value) }}
                  {...dragHandle(which)}
                >
                  <span className="h-8 w-2.5 rounded-full bg-spike shadow" />
                </button>
              )
            })}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-500">
            <span>{formatTimestamp(preview.start)}</span>
            <span>{formatTimestamp(preview.end)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionButton size="sm" variant="secondary" onClick={togglePlay} disabled={!url.data}>
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />} {playing ? 'Pause' : 'Play'}
          </ActionButton>
          <ActionButton size="sm" variant="secondary" onClick={playSelection} disabled={!url.data}>
            <Play className="size-3.5" /> Play clip
          </ActionButton>
          <ActionButton size="sm" variant="secondary" onClick={() => setStart(now)} disabled={!url.data}>
            Start here
          </ActionButton>
          <ActionButton size="sm" variant="secondary" onClick={() => setEnd(now)} disabled={!url.data}>
            End here
          </ActionButton>
          {!isOriginal && (
            <ActionButton size="sm" variant="secondary" onClick={() => setRange(original)} title="Back to the range SpikeCut picked">
              <RotateCcw className="size-3.5" /> Reset
            </ActionButton>
          )}
        </div>

        {error && <Alert>{error}</Alert>}

        <div className="flex flex-wrap items-center gap-2 border-t border-white/6 pt-3">
          {dirty ? (
            <ActionButton size="sm" onClick={save} loading={trim.isPending}>
              Save trim
            </ActionButton>
          ) : (
            <ActionButton size="sm" onClick={onMakeClip} loading={making} disabled={!canMake}>
              <Wand2 className="size-3.5" /> Make clip · 1 credit
            </ActionButton>
          )}
          <p className="text-xs text-ink-500">
            {dirty ? 'Save before making the clip — trimming is free.' : 'Drag the handles or use “Start here” / “End here”. Arrow keys nudge by 0.5s.'}
          </p>
        </div>
      </div>
    </div>
  )
}
