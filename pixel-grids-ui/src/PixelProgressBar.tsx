import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useReducer,
  useRef,
} from 'react'
import { GridCanvas } from './GridCanvas'
import {
  buildFillTiers,
  clamp01to100,
  clampLoadingGlitchFrameStride,
  computeProgressPixelData,
} from './pixelProgressBarModel'
import type { PixelGridExportHandle } from './pixelGridExportHandle'

export type PixelProgressBarProps = {
  /** Заполнение, 0–100 (игнорируется в режиме loading) */
  value: number
  /** Число строк пиксельной сетки */
  rows: number
  /** Число колонок (ширина полосы в «пикселях») */
  cols: number
  /** Размер ячейки в px (по умолчанию 12) */
  cellSize?: number
  /** Цвет заполненных пикселей */
  fillColor?: string
  /** Режим загрузки: анимация заполнения от 0 до 100 */
  loading?: boolean
  /** Длительность одного цикла 0→100 в мс (по умолчанию 4000) */
  loadingDuration?: number
  /** Зацикливать анимацию (по умолчанию true) */
  loadingLoop?: boolean
  /**
   * Сколько RAF-кадров на один шаг фазы глитча при `loading` (больше — реже мерцание).
   * По умолчанию берётся из библиотечного дефолта (~48).
   */
  loadingGlitchFrameStride?: number
  /**
   * `true` — три уровня яркости и глитч у кончика полоски.
   * `false` — как раньше: залито одним `fillColor`, незалито выкл (без полупрозрачных точек).
   * @default true
   */
  tipGlitchTiers?: boolean
  /**
   * Незаполненные ячейки как у PixelInvaders (`PIXEL_OFF`), без полупрозрачного ghost.
   */
  neutralOffPixels?: boolean
  /**
   * При `loading`: заполнение «змейкой» по периметру внутрь (против часовой стрелки на экране).
   * @default false
   */
  loadingSnake?: boolean
  /**
   * При `loading`: отдельный сценарий — ровный край слева направо и «полосочки» у фронта;
   * без tier-глитча и без мерцания кромки (`loadingGlitchFrame` не влияет).
   * Если включены и `loadingSnake`, и `loadingStripes`, действует только змейка.
   * @default false
   */
  loadingStripes?: boolean
  /**
   * При `loading`: горизонтальная заливка и по центру «NN%»; цифры чёрные на залитой части,
   * белые на незалитой. Не использует `loadingGlitchFrame`. Приоритет ниже змейки и полосочек.
   * @default false
   */
  loadingPercentLabel?: boolean
  className?: string
  'aria-label'?: string
}

type LoadingAnimState = { value: number; glitchFrame: number }

function loadingAnimReducer(
  state: LoadingAnimState,
  action: { type: 'tick'; value: number }
): LoadingAnimState {
  return {
    value: action.value,
    glitchFrame: (state.glitchFrame + 1) % 1_000_000,
  }
}

/** Пиксельная полоса прогресса: слева направо по колонкам. */
export const PixelProgressBar = forwardRef<
  PixelGridExportHandle,
  PixelProgressBarProps
>(function PixelProgressBar(
  {
    value,
    rows,
    cols,
    cellSize = 12,
    fillColor = '#9aac7f',
    loading = false,
    loadingDuration = 4000,
    loadingLoop = true,
    loadingGlitchFrameStride,
    tipGlitchTiers = true,
    neutralOffPixels = false,
    loadingSnake = false,
    loadingStripes = false,
    loadingPercentLabel = false,
    className,
    'aria-label': ariaLabel,
  },
  ref
) {
  const safeRows = Math.max(1, Math.floor(rows))
  const safeCols = Math.max(1, Math.floor(cols))
  /** Дробный cellSize допустим (круглые точки при точном вписывании в слот, напр. 360×45). */
  const safeCell =
    Number.isFinite(cellSize) && cellSize > 0 ? Math.max(0.25, cellSize) : 12

  const tiers = useMemo(() => buildFillTiers(fillColor), [fillColor])
  const safeGlitchStride = clampLoadingGlitchFrameStride(loadingGlitchFrameStride)

  const [loadingAnim, dispatchLoadingAnim] = useReducer(loadingAnimReducer, {
    value: 0,
    glitchFrame: 0,
  })
  const startRef = useRef<number | null>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!loading) return
    const duration = Math.max(100, loadingDuration)

    const tick = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp
      const elapsed = timestamp - startRef.current
      const t = Math.min(1, elapsed / duration)
      const v = t * 100
      dispatchLoadingAnim({ type: 'tick', value: v })
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else if (loadingLoop) {
        startRef.current = null
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    startRef.current = null
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [loading, loadingDuration, loadingLoop])

  const displayValue = loading ? loadingAnim.value : clamp01to100(value)
  const loadingGlitchFrame = loadingAnim.glitchFrame
  /** Змейка и полосочки не используют фазу глитча loading — не триггерим лишние пересчёты пикселей. */
  const loadingUsesGlitchAnim =
    loading && !loadingSnake && !loadingStripes && !loadingPercentLabel
  const glitchFrameForCompute = loadingUsesGlitchAnim ? loadingGlitchFrame : 0

  const pixelData = useMemo(
    () =>
      computeProgressPixelData({
        displayValue,
        safeRows,
        safeCols,
        fillColor,
        tiers,
        tipGlitchTiers,
        loading,
        loadingLoop,
        loadingGlitchFrame: glitchFrameForCompute,
        loadingGlitchFrameStride: safeGlitchStride,
        neutralOffPixels,
        loadingSnake,
        loadingStripes,
        loadingPercentLabel,
      }),
    [
      displayValue,
      safeRows,
      safeCols,
      fillColor,
      tiers,
      tipGlitchTiers,
      loading,
      loadingLoop,
      glitchFrameForCompute,
      safeGlitchStride,
      neutralOffPixels,
      loadingSnake,
      loadingStripes,
      loadingPercentLabel,
    ]
  )

  useImperativeHandle(
    ref,
    () => ({
      getExportSnapshot: () => ({
        cols: safeCols,
        rows: safeRows,
        cellSize: safeCell,
        pixelData: pixelData.slice(),
      }),
    }),
    [safeCols, safeRows, safeCell, pixelData]
  )

  const label =
    ariaLabel ?? `Progress ${Math.round(displayValue)} percent`

  return (
    <div
      className={className}
      style={{ width: 'max-content', lineHeight: 0 }}
      role="progressbar"
      aria-valuenow={Math.round(displayValue)}
      aria-busy={loading && (loadingLoop || displayValue < 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <GridCanvas
        cols={safeCols}
        rows={safeRows}
        cellSize={safeCell}
        pixelData={pixelData}
        ariaLabel={label}
        incremental
      />
    </div>
  )
})

PixelProgressBar.displayName = 'PixelProgressBar'
