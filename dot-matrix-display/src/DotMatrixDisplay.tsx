import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type Ref,
} from 'react'

import { startGlyphDialDrawLoop } from './glyphDial/drawLoop'
import { useGlyphDialFrames } from './glyphDial/useGlyphDialFrames'
import type { ImageFit, ImageMode } from './glyphDial/types'

export type DotMatrixDisplayProps = {
  // Content
  text?: string
  imageSrc?: string

  // Image options
  imageFit?: ImageFit
  imageThreshold?: number
  imageInvert?: boolean
  imageMode?: ImageMode
  imageColor?: boolean // legacy: if false => binary (unless imageMode provided)

  // Layout
  shape?: 'circle' | 'rect'
  size?: number
  width?: number
  height?: number
  cornerRadius?: number // used for rect only
  contentPadding?: number

  // Grid & pixels
  rows?: number
  cols?: number
  pixelShape?: 'circle' | 'square'
  pixelColor?: string

  // Text options (bitmap font)
  scale?: number
  letterSpacing?: number

  // Scroll (text only)
  scroll?: boolean
  /** Текст один раз по центру, без повтора (имеет приоритет над scroll для текста) */
  textNoRepeat?: boolean
  scrollSpeed?: number // columns per second
  scrollGap?: number

  /** Паразитная полоса при появлении текста (только текст, без картинки/GIF) */
  textEntranceRollBand?: boolean
  /** Длительность прохода полосы, мс (450–2200; по умолчанию 950) */
  textEntranceRollBandMs?: number

  /** GIF playback speed in frames per second (lower = slower). Default 15. */
  gifFps?: number

  className?: string
}

function assignMergedRef<T>(
  node: T | null,
  inner: MutableRefObject<T | null>,
  outer: Ref<T> | null | undefined
) {
  inner.current = node
  if (typeof outer === 'function') outer(node)
  else if (outer && 'current' in outer) {
    ;(outer as MutableRefObject<T | null>).current = node
  }
}

export const DotMatrixDisplay = forwardRef<HTMLCanvasElement, DotMatrixDisplayProps>(function DotMatrixDisplay(
  {
  text = 'WALID',
  imageSrc,
  imageFit = 'contain',
  imageThreshold = 0.5,
  imageInvert = false,
  imageMode,
  imageColor = true,
  shape = 'circle',
  size = 320,
  width,
  height,
  cornerRadius,
  contentPadding,
  rows = 64,
  cols = 64,
  pixelShape = 'square',
  pixelColor = '#ffffff',
  scale = 2,
  letterSpacing = 2,
  scroll = true,
  textNoRepeat,
  scrollSpeed = 12,
  scrollGap = 14,
  gifFps = 15,
  textEntranceRollBand = false,
  textEntranceRollBandMs,
  className,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const setCanvasRef = useCallback(
    (node: HTMLCanvasElement | null) => {
      assignMergedRef(node, canvasRef, ref)
    },
    [ref]
  )
  const liveGifImgRef = useRef<HTMLImageElement | null>(null)
  /**
   * Счётчик только для ре-рендера: ref на <img> для blob/data GIF не триггерит обновление сам по себе,
   * а useGlyphDialFrames читает liveGifImgRef.current при рендере. Инкремент после монтирования и onLoad
   * заставляет React снова отрендерить и подхватить готовый img → draw loop получает gifImage.
   */
  const [, setLiveGifRenderKey] = useState(0)
  const bumpLiveGifRender = useCallback(() => {
    setLiveGifRenderKey((n) => n + 1)
  }, [])
  const setLiveGifRef = useCallback((el: HTMLImageElement | null) => {
    ;(liveGifImgRef as MutableRefObject<HTMLImageElement | null>).current = el
    bumpLiveGifRender()
  }, [bumpLiveGifRender])

  const resolvedCornerRadius =
    shape === 'rect' ? (cornerRadius ?? 0) : (cornerRadius ?? 18)

  const textScale = scale

  const { baseFrame, imageFrame, imageFrames, imageFrameDelaysMs, gifImage, imageFrameOpts } = useGlyphDialFrames(
    {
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
    scale: textScale,
    letterSpacing,
    scroll,
    textNoRepeat,
    scrollGap,
    },
    imageSrc?.startsWith('blob:') || imageSrc?.startsWith('data:') ? { liveGifImgRef } : undefined
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    return startGlyphDialDrawLoop(canvas, {
      size,
      width,
      height,
      contentPadding,
      rows,
      cols,
      shape,
      cornerRadius: resolvedCornerRadius,
      pixelShape,
      pixelColor,
      baseFrame,
      imageFrame,
      imageFrames,
      imageFrameDelaysMs,
      gifImage: gifImage ?? null,
      imageFrameOpts: imageFrameOpts ?? null,
      gifFps,
      scroll,
      scrollSpeed,
      scrollGap,
      textEntranceRollBand,
      textEntranceRollBandMs: textEntranceRollBandMs,
    })
  }, [
    size,
    width,
    height,
    contentPadding,
    rows,
    cols,
    shape,
    resolvedCornerRadius,
    pixelShape,
    pixelColor,
    baseFrame,
    imageFrame,
    imageFrames,
    imageFrameDelaysMs,
    gifImage,
    imageFrameOpts,
    gifFps,
    scroll,
    scrollSpeed,
    scrollGap,
    scale,
    textEntranceRollBand,
    textEntranceRollBandMs,
  ])

  return (
    <>
      {(imageSrc?.startsWith('blob:') || imageSrc?.startsWith('data:')) && (
        <img
          ref={setLiveGifRef}
          src={imageSrc}
          alt=""
          aria-hidden
          onLoad={bumpLiveGifRender}
          style={{
            position: 'absolute',
            width: 2,
            height: 2,
            opacity: 0,
            pointerEvents: 'none',
            left: -9999,
            top: 0,
          }}
        />
      )}
      <canvas
        ref={setCanvasRef}
        className={className}
        aria-label="Dot matrix display"
        role="img"
      />
    </>
  )
})

DotMatrixDisplay.displayName = 'DotMatrixDisplay'
