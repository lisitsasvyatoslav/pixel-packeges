import { VIDEO_DECODE_TIMINGS } from './videoPixelLimits'

function waitTwoAnimationFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

function waitSingleAnimationFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve())
  })
}

function waitNAnimationFrames(n: number): Promise<void> {
  return new Promise((resolve) => {
    const step = () => {
      if (--n <= 0) resolve()
      else requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  })
}

/**
 * Дождаться декодированного кадра перед drawImage.
 * `full` — первый кадр / капризные WebM; `fast` — после seek (короче таймаут и меньше rAF).
 */
export function waitForVideoPaint(
  video: HTMLVideoElement,
  mode: 'full' | 'fast'
): Promise<void> {
  const v = video as HTMLVideoElement & {
    requestVideoFrameCallback?: (cb: VideoFrameRequestCallback) => number
  }
  const T = VIDEO_DECODE_TIMINGS
  const timeoutMs = mode === 'full' ? T.paintRvfcFullMs : T.paintRvfcFastMs
  const afterRvfc =
    mode === 'full' ? waitTwoAnimationFrames : waitSingleAnimationFrame
  const fallbackRaf =
    mode === 'full' ? T.paintFallbackRafFull : T.paintFallbackRafFast

  if (typeof v.requestVideoFrameCallback === 'function') {
    return Promise.race([
      new Promise<void>((resolve) => {
        v.requestVideoFrameCallback!(() => {
          void afterRvfc().then(() => resolve())
        })
      }),
      new Promise<void>((resolve) => {
        window.setTimeout(() => {
          void afterRvfc().then(() => resolve())
        }, timeoutMs)
      }),
    ])
  }
  return waitNAnimationFrames(fallbackRaf)
}

/** Экспорт для `videoWarmup` (kick decode после play). */
export { waitTwoAnimationFrames }
