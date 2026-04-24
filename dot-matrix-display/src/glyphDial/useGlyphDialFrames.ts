import type { RefObject } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { frameContentEqual, stabilizeFramesArray } from './frameStable'
import { decodeGifUrlToBitmaps } from './gifDecodeToBitmaps'
import { isGifUrl, isLiveGifSrc, mapGifBitmapsToPixelFrames } from './gifFrame'
import { createImageFrameFromBitmap, loadImageBitmapFromSrc } from './imageFrame'
import { createTextFrame } from './textFrame'
import type { Frame, ImageDither, ImageFit, ImageMode } from './types'
import type { ImageFrameOptions } from './imageFrame'
import { extractVideoPixelFrames } from './extractVideoPixelFrames'

/** Как раньше по умолчанию в DotMatrixDisplay (`imageSamples`). */
const IMAGE_SAMPLES_DEFAULT = 6
/** Видео: 2 подвыборки на ячейку — заметно быстрее decode, на мелкой матрице обычно достаточно. */
const VIDEO_PIXEL_SAMPLES_DEFAULT = 2
/** Как раньше по умолчанию в DotMatrixDisplay (`imageDither`). */
const IMAGE_DITHER_DEFAULT: ImageDither = 'bayer4'

export type ImageMediaType = 'auto' | 'video'

/** Прогресс декода видео в пиксели (`imageMediaType === 'video'`). */
export type VideoPixelProgress = { done: number; total: number }

export type UseGlyphDialFramesParams = {
  text: string
  imageSrc?: string
  /** `video` — `imageSrc` декодируется как видео (обычно blob: от загрузки файла). */
  imageMediaType?: ImageMediaType
  imageFit: ImageFit
  imageThreshold: number
  imageInvert: boolean
  imageMode: ImageMode | undefined
  imageColor: boolean
  rows: number
  cols: number
  shape: 'circle' | 'rect'
  scale: number
  letterSpacing: number
  scroll: boolean
  /** Текст один раз по центру, без повтора */
  textNoRepeat?: boolean
  scrollGap: number
  /** Частота семпла видео в кадры (как gifFps у дисплея). */
  gifFps?: number
  /** Ошибка декодирования видео или сброс (null). */
  onMediaDecodeError?: (message: string | null) => void
  /** Прогресс покадровой обработки видео; `null` — не декодируем / готово / сброс. */
  onVideoPixelProgress?: (progress: VideoPixelProgress | null) => void
}

function resolveImageMode(
  imageMode: ImageMode | undefined,
  imageColor: boolean
): ImageMode {
  return imageMode ?? (imageColor ? 'color' : 'binary')
}

const imageFrameOptions = (
  fit: ImageFit,
  threshold: number,
  samples: number,
  invert: boolean,
  dither: ImageDither,
  mode: ImageMode
) => ({
  fit,
  threshold,
  samples,
  invert,
  dither,
  mode,
})

export type UseGlyphDialFramesOptions = {
  /** Ref to the <img> that the component renders for blob URL GIFs (so the browser animates it). */
  liveGifImgRef?: RefObject<HTMLImageElement | null>
}

export function useGlyphDialFrames(
  params: UseGlyphDialFramesParams,
  options?: UseGlyphDialFramesOptions
): {
  baseFrame: Frame
  imageFrame: Frame | null
  imageFrames: Frame[] | null
  imageFrameDelaysMs: number[]
  gifImage: HTMLImageElement | null
  imageFrameOpts: ImageFrameOptions | null
} {
  const {
    text,
    imageSrc,
    imageMediaType = 'auto',
    imageFit,
    imageThreshold,
    imageInvert,
    imageMode,
    imageColor,
    rows,
    cols,
    shape,
    scale,
    letterSpacing,
    scroll,
    textNoRepeat,
    scrollGap,
    gifFps = 15,
    onMediaDecodeError,
    onVideoPixelProgress,
  } = params

  const onMediaErrRef = useRef(onMediaDecodeError)
  onMediaErrRef.current = onMediaDecodeError
  const onVideoProgressRef = useRef(onVideoPixelProgress)
  onVideoProgressRef.current = onVideoPixelProgress

  const resolvedImageMode = resolveImageMode(imageMode, imageColor)
  const [imageFrame, setImageFrame] = useState<Frame | null>(null)
  const [imageFrames, setImageFrames] = useState<Frame[] | null>(null)
  const [imageFrameDelaysMs, setImageFrameDelaysMs] = useState<number[]>([])
  const gifImageRef = useRef<HTMLImageElement | null>(null)
  const [gifImageReady, setGifImageReady] = useState(false)
  /** Декодированный GIF (без повторного parse/decompress при смене rows/cols). */
  const gifBitmapCacheRef = useRef<{
    src: string
    bitmaps: ImageBitmap[]
    delaysMs: number[]
  } | null>(null)
  const staticBitmapCacheRef = useRef<{ src: string; bmp: ImageBitmap } | null>(
    null
  )

  useEffect(() => {
    return () => {
      const g = gifBitmapCacheRef.current
      if (g) {
        for (const b of g.bitmaps) b.close()
        gifBitmapCacheRef.current = null
      }
      const s = staticBitmapCacheRef.current
      if (s) {
        s.bmp.close()
        staticBitmapCacheRef.current = null
      }
    }
  }, [])

  const imageFrameOpts = useMemo(
    () =>
      imageSrc
        ? imageFrameOptions(
            imageFit,
            imageThreshold,
            IMAGE_SAMPLES_DEFAULT,
            imageInvert,
            IMAGE_DITHER_DEFAULT,
            resolvedImageMode
          )
        : null,
    [
      imageSrc,
      imageFit,
      imageThreshold,
      imageInvert,
      resolvedImageMode,
    ]
  )

  const baseFrame = useMemo(
    (): Frame =>
      createTextFrame({
        text,
        rows,
        cols,
        scale,
        letterSpacing,
        yOffset: shape === 'circle' ? -2 : 0,
        gapCols: scrollGap,
        noRepeat: textNoRepeat ?? !scroll,
      }),
    [text, rows, cols, scale, letterSpacing, shape, scrollGap, scroll, textNoRepeat]
  )

  useEffect(() => {
    let cancelled = false

    if (imageMediaType !== 'video') {
      onVideoProgressRef.current?.(null)
    }

    const releaseGifBitmapCache = () => {
      const g = gifBitmapCacheRef.current
      if (g) {
        for (const b of g.bitmaps) b.close()
        gifBitmapCacheRef.current = null
      }
    }

    const releaseStaticBitmapCache = () => {
      const s = staticBitmapCacheRef.current
      if (s) {
        s.bmp.close()
        staticBitmapCacheRef.current = null
      }
    }

    if (!imageSrc || imageSrc.trim().length === 0) {
      onVideoProgressRef.current?.(null)
      releaseGifBitmapCache()
      releaseStaticBitmapCache()
      setImageFrame(null)
      setImageFrames(null)
      setImageFrameDelaysMs([])
      if (gifImageRef.current?.parentNode) gifImageRef.current.remove()
      gifImageRef.current = null
      setGifImageReady(false)
      onMediaErrRef.current?.(null)
      return
    }

    if (imageMediaType === 'video') {
      releaseGifBitmapCache()
      releaseStaticBitmapCache()
      if (gifImageRef.current?.parentNode) gifImageRef.current.remove()
      gifImageRef.current = null
      setGifImageReady(false)
      onMediaErrRef.current?.(null)
      /** Видео → пиксели отдельно от createImageFrameFromBitmap (WebM/альфа/letterbox). */
      ;(async () => {
        try {
          const { frames, delaysMs } = await extractVideoPixelFrames({
            src: imageSrc,
            rows,
            cols,
            sampleFps: gifFps,
            imageFit,
            imageInvert,
            samplesPerCell: VIDEO_PIXEL_SAMPLES_DEFAULT,
            onFrameProgress: (done, total) => {
              if (!cancelled) {
                onVideoProgressRef.current?.({ done, total })
              }
            },
          })
          if (cancelled) return
          onVideoProgressRef.current?.(null)
          if (frames.length > 0) {
            setImageFrames(frames)
            setImageFrameDelaysMs(delaysMs)
            setImageFrame(frames[0]!)
            onMediaErrRef.current?.(null)
          } else {
            setImageFrame(null)
            setImageFrames(null)
            setImageFrameDelaysMs([])
            onMediaErrRef.current?.('Видео не дало ни одного кадра')
          }
        } catch (e) {
          if (!cancelled) {
            onVideoProgressRef.current?.(null)
            setImageFrame(null)
            setImageFrames(null)
            setImageFrameDelaysMs([])
            const msg = e instanceof Error ? e.message : String(e)
            onMediaErrRef.current?.(msg)
          }
        }
      })()
      return () => {
        cancelled = true
        onVideoProgressRef.current?.(null)
      }
    }
    if (gifImageRef.current?.parentNode) gifImageRef.current.remove()
    gifImageRef.current = null
    setGifImageReady(false)
    if (isLiveGifSrc(imageSrc)) {
      setImageFrame(null)
      setImageFrames(null)
      setImageFrameDelaysMs([])
    }

    const opts = imageFrameOptions(
      imageFit,
      imageThreshold,
      IMAGE_SAMPLES_DEFAULT,
      imageInvert,
      IMAGE_DITHER_DEFAULT,
      resolvedImageMode
    )

    const loadGifAsLiveImage = () => {
      setImageFrame(null)
      setImageFrames(null)
      setImageFrameDelaysMs([])
      const img = new Image()
      if (!imageSrc.startsWith('blob:')) img.crossOrigin = 'anonymous'
      img.style.cssText =
        'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;'
      document.body.appendChild(img)
      img.onload = () => {
        if (!cancelled) {
          gifImageRef.current = img
          setGifImageReady(true)
        } else {
          img.remove()
        }
      }
      img.onerror = () => {
        img.remove()
        if (!cancelled) setFromStaticImage()
      }
      img.src = imageSrc
    }

    const setFromStaticImage = async () => {
      releaseGifBitmapCache()
      const cached = staticBitmapCacheRef.current
      let bitmap: ImageBitmap
      if (cached?.src === imageSrc) {
        bitmap = cached.bmp
      } else {
        releaseStaticBitmapCache()
        bitmap = await loadImageBitmapFromSrc(imageSrc)
        if (cancelled) {
          bitmap.close()
          return
        }
        staticBitmapCacheRef.current = { src: imageSrc, bmp: bitmap }
      }
      if (cancelled) return
      const frame = createImageFrameFromBitmap(bitmap, rows, cols, opts)
      if (!cancelled) {
        setImageFrame(frame)
        setImageFrames(null)
        setImageFrameDelaysMs([])
        gifImageRef.current = null
        setGifImageReady(false)
      }
    }

    ;(async () => {
      try {
        const tryGifFrames =
          isGifUrl(imageSrc) || isLiveGifSrc(imageSrc)
        if (tryGifFrames) {
          try {
            let bitmaps: ImageBitmap[]
            let delaysMs: number[]

            const cache = gifBitmapCacheRef.current
            if (cache && cache.src === imageSrc && cache.bitmaps.length > 0) {
              bitmaps = cache.bitmaps
              delaysMs = cache.delaysMs
            } else {
              if (cache) {
                for (const b of cache.bitmaps) b.close()
                gifBitmapCacheRef.current = null
              }
              const dec = await decodeGifUrlToBitmaps(imageSrc)
              if (cancelled) {
                for (const b of dec.bitmaps) b.close()
                return
              }
              bitmaps = dec.bitmaps
              delaysMs = dec.delaysMs
              if (bitmaps.length > 0) {
                gifBitmapCacheRef.current = {
                  src: imageSrc,
                  bitmaps,
                  delaysMs,
                }
              }
            }

            if (cancelled) return

            if (bitmaps.length > 0) {
              const s = staticBitmapCacheRef.current
              if (s) {
                s.bmp.close()
                staticBitmapCacheRef.current = null
              }
              const frames = mapGifBitmapsToPixelFrames(
                bitmaps,
                rows,
                cols,
                opts
              )
              setImageFrames(frames)
              setImageFrameDelaysMs(delaysMs)
              setImageFrame(frames[0]!)
            } else {
              if (isLiveGifSrc(imageSrc)) {
                await setFromStaticImage()
              } else {
                loadGifAsLiveImage()
              }
            }
          } catch {
            if (isLiveGifSrc(imageSrc)) {
              await setFromStaticImage()
            } else {
              loadGifAsLiveImage()
            }
          }
        } else {
          await setFromStaticImage()
        }
      } catch {
        if (!cancelled) {
          setImageFrame(null)
          setImageFrames(null)
          setImageFrameDelaysMs([])
        }
      }
    })()

    return () => {
      cancelled = true
      if (gifImageRef.current?.parentNode) {
        gifImageRef.current.remove()
      }
      gifImageRef.current = null
      setGifImageReady(false)
    }
  }, [
    imageSrc,
    imageMediaType,
    gifFps,
    rows,
    cols,
    imageFit,
    imageThreshold,
    imageInvert,
    resolvedImageMode,
  ])

  const liveRef = options?.liveGifImgRef?.current ?? null
  const liveReady =
    liveRef != null &&
    isLiveGifSrc(params.imageSrc ?? '') &&
    liveRef.complete &&
    liveRef.naturalWidth > 0
  const gifImage = liveReady ? liveRef : gifImageReady ? gifImageRef.current : null

  /** Сохраняем прежние ссылки на Frame, если буфер совпал — меньше перезапусков draw loop в DotMatrixDisplay. */
  const stableBaseRef = useRef(baseFrame)
  if (!frameContentEqual(stableBaseRef.current, baseFrame)) {
    stableBaseRef.current = baseFrame
  }
  const stableBaseFrame = stableBaseRef.current

  const stableImageRef = useRef<Frame | null>(null)
  if (imageFrame === null) {
    stableImageRef.current = null
  } else if (
    stableImageRef.current === null ||
    !frameContentEqual(stableImageRef.current, imageFrame)
  ) {
    stableImageRef.current = imageFrame
  }
  const stableImageFrame = stableImageRef.current

  const stableImageFramesRef = useRef<Frame[] | null>(null)
  stableImageFramesRef.current = stabilizeFramesArray(
    stableImageFramesRef.current,
    imageFrames
  )

  return {
    baseFrame: stableBaseFrame,
    imageFrame: stableImageFrame,
    imageFrames: stableImageFramesRef.current,
    imageFrameDelaysMs,
    gifImage,
    imageFrameOpts,
  }
}
