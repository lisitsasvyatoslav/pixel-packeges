import { waitUntilTimeBuffered } from './videoBufferedUtils'
import { VIDEO_DECODE_TIMINGS } from './videoPixelLimits'
import { waitForVideoPaint } from './videoPaintSync'

const T = VIDEO_DECODE_TIMINGS

export async function seekVideo(
  video: HTMLVideoElement,
  t: number,
  durationForSeek: number,
  paintMode: 'full' | 'fast',
  bufferWaitMs: number
): Promise<void> {
  const dur = durationForSeek
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error('Некорректная длительность видео')
  }
  const target = Math.max(0, Math.min(t, dur - T.seekTargetClampEps))

  await waitUntilTimeBuffered(video, target, bufferWaitMs)

  const finishPaintOnly = async () => {
    await waitForVideoPaint(video, paintMode)
  }

  if (Math.abs(video.currentTime - target) < T.seekAlreadyAtTargetSec) {
    await finishPaintOnly()
    return
  }

  await new Promise<void>((resolve, reject) => {
    let settled = false
    let timeoutId = 0
    const cleanup = () => {
      window.clearTimeout(timeoutId)
    }
    const safeResolve = () => {
      if (settled) return
      settled = true
      cleanup()
      resolve()
    }
    const safeReject = (err: Error) => {
      if (settled) return
      settled = true
      cleanup()
      reject(err)
    }
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onErr)
      void waitForVideoPaint(video, paintMode).then(() => safeResolve())
    }
    const onErr = () => {
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onErr)
      safeReject(new Error('Ошибка позиционирования по видео'))
    }
    video.addEventListener('seeked', onSeeked)
    video.addEventListener('error', onErr)
    timeoutId = window.setTimeout(() => {
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onErr)
      safeReject(
        new Error(
          'Таймаут seek по видео — мало данных в буфере, необычный кодек или повреждённый файл. Попробуйте перекодировать в H.264+AAC (MP4) или VP9/WebM.'
        )
      )
    }, T.seekTimeoutMs)
    try {
      video.currentTime = target
    } catch {
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onErr)
      safeReject(new Error('Не удалось перейти к кадру видео'))
      return
    }
    /*
     * Часть движков завершают seek до microtask: seeked не приходит, но seeking === false.
     */
    requestAnimationFrame(() => {
      if (settled) return
      if (
        !video.seeking &&
        Math.abs(video.currentTime - target) < T.seekRafNoSeekedToleranceSec
      ) {
        video.removeEventListener('seeked', onSeeked)
        video.removeEventListener('error', onErr)
        cleanup()
        void waitForVideoPaint(video, paintMode).then(() => safeResolve())
      }
    })
  })
}
