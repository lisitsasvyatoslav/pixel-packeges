import type { RefObject } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { frameContentEqual, stabilizeFramesArray } from './frameStable'
import { isGifUrl, isLiveGifSrc, loadGifFrames } from './gifFrame'
import { createImageFrameFromBitmap, loadImageBitmapFromSrc } from './imageFrame'
import { createTextFrame } from './textFrame'
import type { Frame, ImageDither, ImageFit, ImageMode } from './types'
import type { ImageFrameOptions } from './imageFrame'

/** Как раньше по умолчанию в DotMatrixDisplay (`imageSamples`). */
const IMAGE_SAMPLES_DEFAULT = 6
/** Как раньше по умолчанию в DotMatrixDisplay (`imageDither`). */
const IMAGE_DITHER_DEFAULT: ImageDither = 'bayer4'

export type UseGlyphDialFramesParams = {
  text: string
  imageSrc?: string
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
  } = params

  const resolvedImageMode = resolveImageMode(imageMode, imageColor)
  const [imageFrame, setImageFrame] = useState<Frame | null>(null)
  const [imageFrames, setImageFrames] = useState<Frame[] | null>(null)
  const [imageFrameDelaysMs, setImageFrameDelaysMs] = useState<number[]>([])
  const gifImageRef = useRef<HTMLImageElement | null>(null)
  const [gifImageReady, setGifImageReady] = useState(false)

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

    if (!imageSrc || imageSrc.trim().length === 0) {
      setImageFrame(null)
      setImageFrames(null)
      setImageFrameDelaysMs([])
      if (gifImageRef.current?.parentNode) gifImageRef.current.remove()
      gifImageRef.current = null
      setGifImageReady(false)
      return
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
      const bitmap = await loadImageBitmapFromSrc(imageSrc)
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
            const { frames, delaysMs } = await loadGifFrames(
              imageSrc,
              rows,
              cols,
              opts
            )
            if (cancelled) return
            if (frames.length > 0) {
              setImageFrames(frames)
              setImageFrameDelaysMs(delaysMs)
              setImageFrame(frames[0])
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
