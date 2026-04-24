import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type MutableRefObject,
  type Ref,
  type RefObject,
} from 'react'

import { startGlyphDialDrawLoop } from './glyphDial/drawLoop'
import {
  buildDotMatrixFrameSvg,
  buildStaticImageDotMatrixSvg,
} from './glyphDial/frameToSvg'
import { encodePixelAnimationGifBlob } from './glyphDial/pixelAnimationGifExport'
import { buildAnimatedDotMatrixSvg } from './glyphDial/pixelAnimationSvgExport'
import {
  useGlyphDialFrames,
  type ImageMediaType,
  type VideoPixelProgress,
} from './glyphDial/useGlyphDialFrames'
import type { Frame, ImageFit, ImageMode } from './glyphDial/types'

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
  /**
   * Построчное появление текста сверху вниз (только текст). Имеет приоритет над
   * `textEntranceRollBand`.
   */
  textEntranceRowReveal?: boolean
  /** Длительность построчного появления, мс; если не задано — `textEntranceRollBandMs` / 950 */
  textEntranceRowRevealMs?: number

  /** GIF playback speed in frames per second (lower = slower). Default 15. */
  gifFps?: number

  /**
   * `video` — трактовать `imageSrc` как видео и семплировать в кадры сетки (blob:/data:/http:).
   * По умолчанию `auto` — прежняя логика (GIF/картинка).
   */
  imageMediaType?: ImageMediaType

  /** Сообщение об ошибке декодирования видео или сброс (null). */
  onMediaDecodeError?: (message: string | null) => void

  /**
   * Прогресс декодирования видео в пиксели (`imageMediaType="video"`).
   * `null` — нет активной обработки или она завершена.
   */
  onVideoPixelProgress?: (progress: VideoPixelProgress | null) => void

  /**
   * Внешние покадровые кадры (например кастомный растр в приложении).
   * Если массив непустой, подменяют декодирование imageSrc для отрисовки и экспорта.
   */
  externalPixelFrames?: Frame[] | null
  /** Задержки к кадрам из externalPixelFrames (мс); если длина не совпадает — берётся gifFps. */
  externalPixelFrameDelaysMs?: number[]

  /**
   * true — внешний пайплайн ещё не отдал кадры (halftone и т.д.); крутим rAF, чтобы не зависнуть на пустом холсте.
   */
  externalRasterPending?: boolean

  /**
   * Яркость ячейки → размер «пятна» (spot halftone), а не прозрачность:
   * для circle — радиус эллипса, для square — сторона квадрата.
   * Одноцветный кадр без rgb.
   */
  mapIntensityToDotRadius?: boolean
  /** Доля зазора между пикселями (0.04…0.45). По умолчанию 0.2. */
  pixelGapRatio?: number
  /** Степень: размер ∝ яркость^exponent (0.5 как раньше — квадратный корень). */
  spotHalftoneSizeExponent?: number
  spotHalftoneMinScale?: number
  spotHalftoneMaxScale?: number
  /** 0…1: яркость ниже порога — пятно не рисуется (нет мелочи на фоне). */
  spotHalftoneIntensityFloor?: number
  matrixBackgroundMode?: 'gradient' | 'solid'
  matrixSolidBackgroundColor?: string
  gridRotationDeg?: number

  className?: string

  /** Императивный API (например экспорт SVG). Не заменяет ref на элемент canvas. */
  matrixApiRef?: RefObject<DotMatrixMatrixApi | null>
}

export type DotMatrixMatrixApi = {
  /** Статичная картинка в сетке (не GIF-анимация и не скрытый img для GIF). */
  exportStaticImageSvg: () => string | null
  /** Текст в сетке; null если сейчас показывается картинка или GIF. */
  exportTextSvg: () => string | null
  /**
   * Пиксельная анимация из декодированного GIF (`imageFrames`) → GIF-файл.
   * null если нет покадровых кадров (статичная картинка, только потоковый GIF через img и т.п.).
   */
  exportPixelAnimationGif: () => Blob | null
  /**
   * Те же кадры, что и для GIF: один SVG со SMIL (calcMode discrete) и path по цвету (скорость по gifFps).
   */
  exportPixelAnimationSvg: () => string | null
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
  imageMediaType = 'auto',
  onMediaDecodeError,
  onVideoPixelProgress,
  externalPixelFrames = null,
  externalPixelFrameDelaysMs,
  externalRasterPending = false,
  mapIntensityToDotRadius = false,
  pixelGapRatio,
  spotHalftoneSizeExponent,
  spotHalftoneMinScale,
  spotHalftoneMaxScale,
  spotHalftoneIntensityFloor,
  matrixBackgroundMode,
  matrixSolidBackgroundColor,
  gridRotationDeg,
  textEntranceRollBand = false,
  textEntranceRollBandMs,
  textEntranceRowReveal = false,
  textEntranceRowRevealMs,
  className,
  matrixApiRef,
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

  const dummyMatrixApiRef = useRef<DotMatrixMatrixApi | null>(null)

  const useLiveGifImg =
    imageMediaType !== 'video' &&
    (imageSrc?.startsWith('blob:') || imageSrc?.startsWith('data:'))

  const {
    baseFrame,
    imageFrame: internalImageFrame,
    imageFrames: internalImageFrames,
    imageFrameDelaysMs: internalImageFrameDelaysMs,
    gifImage: internalGifImage,
    imageFrameOpts: internalImageFrameOpts,
  } = useGlyphDialFrames(
    {
    text,
    imageSrc,
    imageMediaType,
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
    gifFps,
    onMediaDecodeError,
    onVideoPixelProgress,
    },
    useLiveGifImg ? { liveGifImgRef } : undefined
  )

  const ext = externalPixelFrames
  const useExternalFrames = ext != null && ext.length > 0
  const fpsClamped = Math.max(1, Math.min(60, gifFps))
  const defaultExtDelay = Math.round(1000 / fpsClamped)
  const imageFrame = useExternalFrames ? ext[0]! : internalImageFrame
  const imageFrames = useExternalFrames ? ext : internalImageFrames
  const imageFrameDelaysMs = useExternalFrames
    ? externalPixelFrameDelaysMs?.length === ext!.length
      ? externalPixelFrameDelaysMs
      : ext!.map(() => defaultExtDelay)
    : internalImageFrameDelaysMs
  const gifImage = useExternalFrames ? null : internalGifImage
  const imageFrameOpts = useExternalFrames ? null : internalImageFrameOpts

  const pendingImageDecode =
    externalRasterPending ||
    (Boolean(imageSrc?.trim()) &&
      !useExternalFrames &&
      imageFrame == null &&
      (imageFrames == null || imageFrames.length === 0) &&
      gifImage == null)

  useImperativeHandle(
    matrixApiRef ?? dummyMatrixApiRef,
    (): DotMatrixMatrixApi => ({
      exportStaticImageSvg: () => {
        if (imageFrame == null) return null
        // Один кадр — статичный SVG; несколько кадров — только анимированный экспорт.
        if (imageFrames != null && imageFrames.length > 1) return null
        // Не отсекаем по gifImage: для blob/data URL скрытый <img> всегда даёт liveRef,
        // и gifImage не пустой даже у статичного JPEG — кадр для SVG уже в imageFrame.
        const svg = buildStaticImageDotMatrixSvg({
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
          frame: imageFrame,
          mapIntensityToDotRadius,
          pixelGapRatio,
          spotHalftoneSizeExponent,
          spotHalftoneMinScale,
          spotHalftoneMaxScale,
          spotHalftoneIntensityFloor,
          matrixBackgroundMode,
          matrixSolidBackgroundColor,
          gridRotationDeg,
        })
        return svg || null
      },
      exportTextSvg: () => {
        if (imageFrames != null && imageFrames.length > 0) return null
        if (imageFrame != null) return null
        if (gifImage != null) return null
        const rowRevealMs = textEntranceRowReveal
          ? Math.max(
              450,
              Math.min(
                2200,
                textEntranceRowRevealMs ?? textEntranceRollBandMs ?? 950
              )
            )
          : 0
        const rollMs =
          textEntranceRollBand && !textEntranceRowReveal
            ? Math.max(450, Math.min(2200, textEntranceRollBandMs ?? 950))
            : 0
        const entranceMs = Math.max(rowRevealMs, rollMs)
        const textExportElapsedSec =
          entranceMs > 0 ? entranceMs / 1000 + 0.001 : 0
        const svg = buildDotMatrixFrameSvg({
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
          frame: baseFrame,
          contentMode: 'text',
          scroll,
          scrollSpeed,
          textEntranceRollBand,
          textEntranceRollBandMs,
          textEntranceRowReveal,
          textEntranceRowRevealMs,
          textExportElapsedSec,
        })
        return svg || null
      },
      exportPixelAnimationGif: () => {
        if (imageFrames == null || imageFrames.length === 0) return null
        return encodePixelAnimationGifBlob(
          imageFrames,
          imageFrameDelaysMs,
          {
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
            gifFps,
            mapIntensityToDotRadius,
            pixelGapRatio,
            spotHalftoneSizeExponent,
            spotHalftoneMinScale,
            spotHalftoneMaxScale,
            spotHalftoneIntensityFloor,
            matrixBackgroundMode,
            matrixSolidBackgroundColor,
            gridRotationDeg,
          }
        )
      },
      exportPixelAnimationSvg: () => {
        if (imageFrames == null || imageFrames.length === 0) return null
        return buildAnimatedDotMatrixSvg(imageFrames, {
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
          gifFps,
          mapIntensityToDotRadius,
          pixelGapRatio,
          spotHalftoneSizeExponent,
          spotHalftoneMinScale,
          spotHalftoneMaxScale,
          spotHalftoneIntensityFloor,
          matrixBackgroundMode,
          matrixSolidBackgroundColor,
          gridRotationDeg,
        })
      },
    }),
    [
      imageSrc,
      imageFrame,
      imageFrames,
      gifImage,
      baseFrame,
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
      scroll,
      scrollSpeed,
      textEntranceRollBand,
      textEntranceRollBandMs,
      textEntranceRowReveal,
      textEntranceRowRevealMs,
      imageFrameDelaysMs,
      gifFps,
      mapIntensityToDotRadius,
      pixelGapRatio,
      spotHalftoneSizeExponent,
      spotHalftoneMinScale,
      spotHalftoneMaxScale,
      spotHalftoneIntensityFloor,
      matrixBackgroundMode,
      matrixSolidBackgroundColor,
      gridRotationDeg,
    ]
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
      textEntranceRowReveal,
      textEntranceRowRevealMs,
      mapIntensityToDotRadius,
      pixelGapRatio,
      spotHalftoneSizeExponent,
      spotHalftoneMinScale,
      spotHalftoneMaxScale,
      spotHalftoneIntensityFloor,
      matrixBackgroundMode,
      matrixSolidBackgroundColor,
      gridRotationDeg,
      pendingImageDecode,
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
    textEntranceRowReveal,
    textEntranceRowRevealMs,
    mapIntensityToDotRadius,
    pixelGapRatio,
    spotHalftoneSizeExponent,
    spotHalftoneMinScale,
    spotHalftoneMaxScale,
    spotHalftoneIntensityFloor,
    matrixBackgroundMode,
    matrixSolidBackgroundColor,
    gridRotationDeg,
    pendingImageDecode,
  ])

  return (
    <>
      {useLiveGifImg && (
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
