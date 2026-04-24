import { BUFFER_T_EPS } from './videoPixelLimits'

export function isTimeBuffered(video: HTMLVideoElement, t: number): boolean {
  try {
    const b = video.buffered
    if (b.length === 0) return false
    for (let i = 0; i < b.length; i++) {
      const start = b.start(i)
      const end = b.end(i)
      if (t + BUFFER_T_EPS >= start && t - BUFFER_T_EPS <= end) return true
    }
  } catch {
    return false
  }
  return false
}

/**
 * Дождаться, пока диапазон buffered покроет время t (moov в конце MP4, ленивый WebM).
 * По таймауту выходим — для blob: часто seek всё равно сработает.
 */
export async function waitUntilTimeBuffered(
  video: HTMLVideoElement,
  t: number,
  maxMs: number
): Promise<void> {
  if (isTimeBuffered(video, t)) return
  const deadline = Date.now() + maxMs
  while (Date.now() < deadline) {
    await new Promise<void>((resolve) => {
      const left = Math.max(1, Math.min(220, deadline - Date.now()))
      const timer = window.setTimeout(resolve, left)
      const bump = () => {
        window.clearTimeout(timer)
        video.removeEventListener('progress', bump)
        video.removeEventListener('loadeddata', bump)
        video.removeEventListener('canplay', bump)
        video.removeEventListener('canplaythrough', bump)
        resolve()
      }
      video.addEventListener('progress', bump, { once: true })
      video.addEventListener('loadeddata', bump, { once: true })
      video.addEventListener('canplay', bump, { once: true })
      video.addEventListener('canplaythrough', bump, { once: true })
    })
    if (isTimeBuffered(video, t)) return
  }
}

export function getBufferedEndSec(video: HTMLVideoElement): number | null {
  try {
    if (video.buffered.length === 0) return null
    const end = video.buffered.end(video.buffered.length - 1)
    if (Number.isFinite(end) && end > 0) return end
  } catch {
    /* ignore */
  }
  return null
}

/** Есть ли у элемента ненулевой seekable-диапазон (часто спасает WebM с duration === Infinity). */
export function hasPositiveSeekable(video: HTMLVideoElement): boolean {
  try {
    if (video.seekable.length === 0) return false
    const end = video.seekable.end(video.seekable.length - 1)
    return Number.isFinite(end) && end > 0
  } catch {
    return false
  }
}
