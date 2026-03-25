import { useEffect, useMemo, useReducer, useRef } from 'react'
import { GridCanvas } from './GridCanvas'
import {
  buildFillTiers,
  clamp01to100,
  computeProgressPixelData,
} from './pixelProgressBarModel'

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
   * `true` — три уровня яркости и глитч у кончика полоски.
   * `false` — как раньше: залито одним `fillColor`, незалито выкл (без полупрозрачных точек).
   * @default true
   */
  tipGlitchTiers?: boolean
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
export function PixelProgressBar({
  value,
  rows,
  cols,
  cellSize = 12,
  fillColor = '#b8e986',
  loading = false,
  loadingDuration = 4000,
  loadingLoop = true,
  tipGlitchTiers = true,
  className,
  'aria-label': ariaLabel,
}: PixelProgressBarProps) {
  const safeRows = Math.max(1, Math.floor(rows))
  const safeCols = Math.max(1, Math.floor(cols))
  const safeCell = Math.max(1, Math.floor(cellSize))

  const tiers = useMemo(() => buildFillTiers(fillColor), [fillColor])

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
        loadingGlitchFrame,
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
      loadingGlitchFrame,
    ]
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
}
