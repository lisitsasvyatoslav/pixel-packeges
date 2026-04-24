import { createImageFrameFromBitmap } from '../imageFrame'
import { createImageBitmapSafe } from '../safeImageBitmap'
import { decodeDimensionsForGrid } from './videoDecodeDimensions'
import {
  clampDurationForSeek,
  resolvePlaybackDuration,
} from './videoDurationUtils'
import {
  formatVideoSrcForLog,
  VIDEO_DECODE_TIMINGS,
  VIDEO_LOG_PREFIX,
  VIDEO_PIXEL_LIMITS,
} from './videoPixelLimits'
import { seekVideo } from './videoSeek'
import {
  attachVideoForPixelDecode,
  detachVideoForPixelDecode,
  waitVideoReadyForSampling,
} from './videoWarmup'
import type { ImageFrameOptions } from '../imageFrame'
import type { Frame } from '../types'
import type { VideoPixelLimits } from './videoPixelLimits'

export { VIDEO_PIXEL_LIMITS } from './videoPixelLimits'
export type { VideoPixelLimits } from './videoPixelLimits'

export type LoadVideoPixelFramesParams = {
  src: string
  rows: number
  cols: number
  opts: ImageFrameOptions
  /** Как gifFps на дисплее: интервал между кадрами ~ 1/sampleFps. */
  sampleFps: number
  limits?: VideoPixelLimits
  /** Если задано, подменяет createImageFrameFromBitmap (кастомная пикселизация). */
  mapBitmapToFrame?: (
    bitmap: ImageBitmap,
    rows: number,
    cols: number
  ) => Frame
  /**
   * Быстрый путь: кадр уже в decode-canvas (cw×ch), без createImageBitmap на кадр.
   * Если задано вместе с mapBitmapToFrame — используется это.
   */
  mapDecodeCanvasToFrame?: (
    ctx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    rows: number,
    cols: number
  ) => Frame
  /** Покадровый прогресс извлечения: `done` обработано, `total` запланировано. */
  onFrameProgress?: (done: number, total: number) => void
}

/** Уступка главному потоку между кадрами (длинные ролики). */
const YIELD_EVERY_N_FRAMES = 8

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve())
  })
}

/**
 * Разбор видео (blob:/data:/https:) в массив пиксельных кадров.
 * @throws Error с понятным текстом при нарушении лимитов или сбое декодера.
 */
export async function loadVideoPixelFrames(
  params: LoadVideoPixelFramesParams
): Promise<{ frames: Frame[]; delaysMs: number[] }> {
  if (typeof document === 'undefined') {
    throw new Error('Декодирование видео доступно только в браузере')
  }

  const tStart = performance.now()
  const L = { ...VIDEO_PIXEL_LIMITS, ...params.limits }
  const fps = Math.max(1, Math.min(60, params.sampleFps))
  const delayMs = Math.min(2000, Math.max(16, Math.round(1000 / fps)))
  const srcLabel = formatVideoSrcForLog(params.src)
  const Tbuf = VIDEO_DECODE_TIMINGS

  console.info(`${VIDEO_LOG_PREFIX} старт декода`, {
    src: srcLabel,
    rows: params.rows,
    cols: params.cols,
    sampleFps: fps,
    stage: 'открытие и метаданные…',
  })

  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.setAttribute('playsinline', '')
  video.preload = 'auto'
  video.src = params.src
  attachVideoForPixelDecode(video)

  try {
    await waitVideoReadyForSampling(video)
    const msMeta = Math.round(performance.now() - tStart)

    const vw = video.videoWidth
    const vh = video.videoHeight
    if (vw <= 0 || vh <= 0) {
      throw new Error('Нулевой размер кадра видео')
    }
    /* Некоторые движки плохо декодят в нулевой/микро layout — даём реальные css-размеры */
    const layW = Math.min(640, Math.max(64, vw))
    const layH = Math.min(360, Math.max(64, vh))
    video.style.width = `${layW}px`
    video.style.height = `${layH}px`

    if (vw > L.maxSourceWidth || vh > L.maxSourceHeight) {
      throw new Error(
        `Видео слишком большое: максимум ${L.maxSourceWidth}×${L.maxSourceHeight} px (сейчас ${vw}×${vh})`
      )
    }

    let effectiveDur: number
    try {
      effectiveDur = resolvePlaybackDuration(video, L.maxDurationSec)
    } catch (e) {
      throw e instanceof Error ? e : new Error(String(e))
    }

    const sampleDur = clampDurationForSeek(video, effectiveDur, L.maxDurationSec)
    let nFrames = Math.max(1, Math.floor(sampleDur * fps))
    nFrames = Math.min(nFrames, L.maxFrames)
    const dt = sampleDur / nFrames

    console.info(`${VIDEO_LOG_PREFIX} метаданные готовы`, {
      ms: msMeta,
      frameSize: `${vw}×${vh}`,
      sampleDurationSec: Number(sampleDur.toFixed(3)),
      framesPlanned: nFrames,
    })

    const { cw, ch } = decodeDimensionsForGrid(
      vw,
      vh,
      params.cols,
      params.rows,
      L
    )

    const canvas = document.createElement('canvas')
    canvas.width = cw
    canvas.height = ch
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) {
      throw new Error('Canvas недоступен')
    }
    ctx.imageSmoothingEnabled = false

    const useCanvasPipeline =
      typeof params.mapDecodeCanvasToFrame === 'function'

    console.info(`${VIDEO_LOG_PREFIX} извлечение кадров`, {
      decodeCanvas: `${cw}×${ch}`,
      pipeline: useCanvasPipeline
        ? 'canvas→пиксели (без ImageBitmap/кадр)'
        : 'ImageBitmap/кадр',
      stage: `покадровый seek + растр (1…${nFrames})`,
      hint: 'время зависит от CPU и кодека; далее — прогресс и оценка остатка по среднему',
    })

    const frames: Frame[] = []
    const delaysMs = Array.from({ length: nFrames }, () => delayMs)
    const tLoop0 = performance.now()
    const progressStep = Math.max(1, Math.floor(nFrames / 8))

    params.onFrameProgress?.(0, nFrames)

    for (let i = 0; i < nFrames; i++) {
      const t =
        i === nFrames - 1
          ? Math.max(0, sampleDur - Tbuf.seekTargetClampEps)
          : i * dt
      await seekVideo(
        video,
        t,
        sampleDur,
        i === 0 ? 'full' : 'fast',
        i === 0 ? Tbuf.bufferWaitFirstMs : Tbuf.bufferWaitRestMs
      )
      /* Непрозрачный фон: WebM с альфой на прозрачном canvas даёт a=0 → яркость 0 → binary «пустая» сетка */
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, cw, ch)
      ctx.drawImage(video, 0, 0, cw, ch)
      if (useCanvasPipeline) {
        frames.push(
          params.mapDecodeCanvasToFrame!(
            ctx,
            cw,
            ch,
            params.rows,
            params.cols
          )
        )
      } else {
        const bitmap = await createImageBitmapSafe(canvas, cw, ch)
        try {
          frames.push(
            params.mapBitmapToFrame
              ? params.mapBitmapToFrame(bitmap, params.rows, params.cols)
              : createImageFrameFromBitmap(
                  bitmap,
                  params.rows,
                  params.cols,
                  params.opts
                )
          )
        } finally {
          bitmap.close()
        }
      }

      params.onFrameProgress?.(i + 1, nFrames)

      if (
        i > 0 &&
        i % YIELD_EVERY_N_FRAMES === 0 &&
        i < nFrames - 1
      ) {
        await yieldToMainThread()
      }

      if (i === 0) {
        const msFirst = Math.round(performance.now() - tLoop0)
        console.info(`${VIDEO_LOG_PREFIX} первый кадр готов`, {
          msSinceLoopStart: msFirst,
          roughTotalMsEstimate: Math.round(msFirst * nFrames),
          note: 'линейная оценка; обычно следующие кадры быстрее первого',
        })
      } else if (i % progressStep === 0 || i === nFrames - 1) {
        const elapsedLoop = performance.now() - tLoop0
        const done = i + 1
        const avg = elapsedLoop / done
        const estLeft = Math.round(avg * (nFrames - done))
        console.info(`${VIDEO_LOG_PREFIX} прогресс`, {
          frame: `${done}/${nFrames}`,
          elapsedMs: Math.round(elapsedLoop),
          estRemainingMs: estLeft,
        })
      }
    }

    if (frames.length === 0) {
      throw new Error('Не удалось извлечь кадры из видео')
    }

    const totalMs = Math.round(performance.now() - tStart)
    console.info(`${VIDEO_LOG_PREFIX} готово`, {
      totalMs,
      frames: frames.length,
      ok: true,
    })

    return { frames, delaysMs }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`${VIDEO_LOG_PREFIX} ошибка`, {
      totalMs: Math.round(performance.now() - tStart),
      message: msg,
      src: srcLabel,
    })
    throw err
  } finally {
    video.removeAttribute('src')
    video.load()
    detachVideoForPixelDecode(video)
  }
}
