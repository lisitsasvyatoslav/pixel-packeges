import { useMemo, useRef } from 'react'
import {
  GAP,
  WIDE_COLS,
  WIDE_ROWS,
  SPACESHIP_ROW_OFFSETS,
  GRID_FILL_COLOR,
} from './constants'
import { GridCanvas } from './GridCanvas'
import {
  GRID1_FILLED,
  GRID3_FILLED,
  GRID4_FILLED,
  GRID5_FILLED,
  getWideGridPixelData,
} from './sprites'
import { useWideGridAnimation } from './useWideGridAnimation'

export type PixelInvadersProps = {
  /** Размер одной ячейки в пикселях */
  cellSize?: number
  /** Цвет включённых пикселей */
  pixelColor?: string
  /** Ширина широкой сетки в колонках (число «пикселей» по горизонтали). По умолчанию 127. */
  wideCols?: number
  /** Множитель скорости анимации широкой сетки (корабль, бластер, инвейдеры). 1 = по умолчанию. */
  animationSpeed?: number
  className?: string
}

/** Пиксельная анимация в стиле Space Invaders: корабль, бластер, инвейдеры на широкой сетке. */
export function PixelInvaders({
  cellSize = 12,
  pixelColor = GRID_FILL_COLOR,
  wideCols = WIDE_COLS,
  animationSpeed = 1,
  className,
}: PixelInvadersProps) {
  const wideBufRef = useRef<(string | null)[]>([])

  const { blasterCol, blasterRowOffset, invaders, spaceshipPhase, frameSeq } =
    useWideGridAnimation(wideCols, animationSpeed)
  const spaceshipRowOffset = SPACESHIP_ROW_OFFSETS[spaceshipPhase]

  const wideGridPixels = useMemo(() => {
    const len = wideCols * WIDE_ROWS
    if (wideBufRef.current.length !== len) {
      wideBufRef.current = new Array(len)
    }
    return getWideGridPixelData(
      pixelColor,
      GRID1_FILLED,
      GRID3_FILLED,
      GRID4_FILLED,
      GRID5_FILLED,
      blasterCol,
      invaders,
      spaceshipRowOffset,
      blasterRowOffset,
      wideCols,
      wideBufRef.current
    )
  }, [
    pixelColor,
    blasterCol,
    invaders,
    spaceshipRowOffset,
    blasterRowOffset,
    wideCols,
    frameSeq,
  ])

  const wideGridW = wideCols * cellSize
  const wideGridH = WIDE_ROWS * cellSize

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: GAP,
        width: 'max-content',
      }}
      role="group"
      aria-label={`Пиксельные инвейдеры, сетка ${wideCols}×${WIDE_ROWS}`}
    >
      <div
        style={{
          width: wideGridW,
          height: wideGridH,
          background: 'transparent',
          borderRadius: 0,
          overflow: 'auto',
        }}
      >
        <GridCanvas
          cols={wideCols}
          rows={WIDE_ROWS}
          cellSize={cellSize}
          pixelData={wideGridPixels}
          incremental
          drawVersion={frameSeq}
          ariaLabel={`Анимация инвейдеров ${wideCols}×${WIDE_ROWS}`}
        />
      </div>
    </div>
  )
}
