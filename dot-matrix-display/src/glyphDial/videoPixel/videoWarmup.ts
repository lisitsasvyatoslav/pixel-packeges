import { videoReadyForSampling } from './videoDurationUtils'
import { VIDEO_DECODE_TIMINGS } from './videoPixelLimits'
import { waitTwoAnimationFrames } from './videoPaintSync'

/** Часть движков не отдаёт кадры элементу <video>, пока он не в документе с ненулевым «layout». */
export function attachVideoForPixelDecode(video: HTMLVideoElement): void {
  if (typeof document === 'undefined' || video.parentNode) return
  video.style.cssText =
    'position:fixed;left:-9999px;top:0;width:4px;height:4px;opacity:0.02;pointer-events:none;z-index:-1;border:0;margin:0;padding:0'
  document.body.appendChild(video)
}

export function detachVideoForPixelDecode(video: HTMLVideoElement): void {
  video.remove()
}

/**
 * WebM и др.: размер кадра и длительность иногда доступны только после loadeddata;
 * без короткого play() часть файлов не отдаёт кадр в canvas.
 */
export function waitVideoReadyForSampling(
  video: HTMLVideoElement
): Promise<void> {
  return new Promise((resolve, reject) => {
    let timeoutId = 0
    let settled = false
    let kickDecodeStarted = false
    const cleanup = () => {
      window.clearTimeout(timeoutId)
      video.removeEventListener('loadedmetadata', onMeta)
      video.removeEventListener('loadeddata', onData)
      video.removeEventListener('durationchange', onDur)
      video.removeEventListener('canplay', onCanPlay)
      video.removeEventListener('timeupdate', onTime)
      video.removeEventListener('progress', onProg)
      video.removeEventListener('error', onErr)
    }
    const onErr = () => {
      if (settled) return
      settled = true
      cleanup()
      reject(new Error('Не удалось открыть видео (формат или источник)'))
    }
    const kickDecode = () => {
      if (kickDecodeStarted || settled) return
      kickDecodeStarted = true
      void (async () => {
        try {
          await video.play()
          await waitTwoAnimationFrames()
          video.pause()
        } catch {
          /* автовоспроизведение / политика — всё равно пробуем дальше */
        }
        tryFinish()
      })()
    }
    const tryFinish = () => {
      if (settled) return
      if (videoReadyForSampling(video)) {
        settled = true
        cleanup()
        resolve()
        return
      }
      const w = video.videoWidth
      const h = video.videoHeight
      if (w > 0 && h > 0) kickDecode()
    }
    const onMeta = () => tryFinish()
    const onData = () => tryFinish()
    const onDur = () => tryFinish()
    const onCanPlay = () => tryFinish()
    const onTime = () => tryFinish()
    const onProg = () => tryFinish()
    video.addEventListener('loadedmetadata', onMeta)
    video.addEventListener('loadeddata', onData)
    video.addEventListener('durationchange', onDur)
    video.addEventListener('canplay', onCanPlay)
    video.addEventListener('timeupdate', onTime)
    video.addEventListener('progress', onProg)
    video.addEventListener('error', onErr)
    timeoutId = window.setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      reject(
        new Error(
          'Таймаут загрузки видео (нет кадра или длительности — проверьте формат и кодек).'
        )
      )
    }, VIDEO_DECODE_TIMINGS.metaWarmupTimeoutMs)
    queueMicrotask(() => tryFinish())
  })
}
