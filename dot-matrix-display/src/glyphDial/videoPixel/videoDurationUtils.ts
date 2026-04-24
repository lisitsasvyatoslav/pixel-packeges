import { getBufferedEndSec, hasPositiveSeekable } from './videoBufferedUtils'
import { VIDEO_DECODE_TIMINGS } from './videoPixelLimits'

const EPS = VIDEO_DECODE_TIMINGS.clampDurationFallbackEps

/**
 * Реальная длина клипа для seek (не завышать оценку — иначе лишние seek и чёрные кадры на части WebM).
 */
export function clampDurationForSeek(
  video: HTMLVideoElement,
  estimated: number,
  maxCap: number
): number {
  const parts: number[] = []
  if (Number.isFinite(estimated) && estimated > 0) {
    parts.push(Math.min(estimated, maxCap))
  }
  const d = video.duration
  if (Number.isFinite(d) && d > 0) {
    parts.push(Math.min(d, maxCap))
  }
  try {
    if (video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1)
      if (Number.isFinite(end) && end > 0) {
        parts.push(Math.min(end, maxCap))
      }
    }
  } catch {
    /* ignore */
  }
  /* buffered на старте часто почти 0 — Math.min() обрезал бы длительность до миллисекунд и давал один чёрный кадр */
  if (parts.length === 0) {
    return Math.min(Math.max(estimated, EPS), maxCap)
  }
  return Math.min(...parts)
}

/**
 * Конечная длительность для семплинга: metadata, seekable или верхняя планка (Infinity у файла).
 */
export function resolvePlaybackDuration(
  video: HTMLVideoElement,
  maxCap: number
): number {
  const d = video.duration
  if (Number.isFinite(d) && d > 0) {
    return Math.min(d, maxCap)
  }
  if (d === Infinity) {
    try {
      if (video.seekable.length > 0) {
        const end = video.seekable.end(video.seekable.length - 1)
        if (Number.isFinite(end) && end > 0) return Math.min(end, maxCap)
      }
    } catch {
      /* ignore */
    }
    const buf = getBufferedEndSec(video)
    if (buf != null) return Math.min(buf, maxCap)
    return maxCap
  }
  try {
    if (video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1)
      if (Number.isFinite(end) && end > 0) return Math.min(end, maxCap)
    }
  } catch {
    /* ignore */
  }
  throw new Error('Пустое или неподдерживаемое видео (нет длительности)')
}

export function videoReadyForSampling(video: HTMLVideoElement): boolean {
  const w = video.videoWidth
  const h = video.videoHeight
  if (w <= 0 || h <= 0) return false
  const d = video.duration
  if (Number.isFinite(d) && d > 0) return true
  if (d === Infinity && hasPositiveSeekable(video)) return true
  if (!Number.isFinite(d) || d <= 0) return hasPositiveSeekable(video)
  return false
}
