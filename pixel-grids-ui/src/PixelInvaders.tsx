import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import {
  DEFAULT_INVADER_STEPS_PER_SPACESHIP_PHASE,
  GAP,
  WIDE_COLS,
  WIDE_ROWS,
  GRID_FILL_COLOR,
  WIDE_INVADER_ROW_OFFSET,
} from './constants'
import { GridCanvas } from './GridCanvas'
import type { PixelGridExportHandle } from './pixelGridExportHandle'
import {
  BLASTER_PIXELS,
  GRID4_FILLED,
  GRID5_FILLED,
  getWideGridPixelData,
} from './sprites'
import type { WideGridCollisionLayout } from './types'
import { useWideGridAnimation } from './useWideGridAnimation'
import {
  clampWideRows,
  clampInvaderLaneCount,
  computeVertOffset,
  computeBlasterBaseRow,
  buildSpaceshipRowOffsets,
  buildInvaderLaneRowOffsets,
  buildInvaderPhasePattern,
  getSpriteRowBounds01,
  makeInvaderRowOffsetGetter,
  type InvadersWideRows,
} from './wideInvadersLayout'

export type PixelInvadersProps = {
  /** Размер одной ячейки в пикселях */
  cellSize?: number
  /** Цвет включённых пикселей */
  pixelColor?: string
  /** Ширина широкой сетки в колонках (число «пикселей» по горизонтали). По умолчанию 127. */
  wideCols?: number
  /** Высота сетки в строках (8–16). По умолчанию 16. */
  wideRows?: InvadersWideRows
  /** Сколько вертикальных «полос» в змейке инвейдеров (1–12). По умолчанию 3. */
  invaderLaneCount?: number
  /**
   * Пиксели корабля слева: координаты [col, row] 1-based в локальной сетке спрайта.
   * Передайте `GRID1_FILLED` (8×8) или `SPACESHIP_6X6_FILLED` (6×6) из пакета `pixel-grids-ui`.
   */
  spaceshipFilled: readonly [number, number][]
  /**
   * Пиксели живого инвейдера (`alive`): `[col, row]` 1-based.
   * Например `GRID3_FILLED` или `INVADER_7COL_FILLED` из пакета.
   */
  invaderAliveFilled: readonly [number, number][]
  /** Множитель скорости анимации широкой сетки (корабль, бластер, инвейдеры). 1 = по умолчанию. */
  animationSpeed?: number
  /**
   * После стольких горизонтальных шагов конвоя инвейдеров сдвигается одна фаза вертикали корабля (1–100).
   * Больше — медленнее качается; по умолчанию см. `DEFAULT_INVADER_STEPS_PER_SPACESHIP_PHASE`.
   */
  invaderStepsPerSpaceshipPhase?: number
  className?: string
}

/** Пиксельная анимация в стиле Space Invaders: корабль, бластер, инвейдеры на широкой сетке. */
export const PixelInvaders = forwardRef<PixelGridExportHandle, PixelInvadersProps>(
  function PixelInvaders(
    {
      cellSize = 12,
      pixelColor = GRID_FILL_COLOR,
      wideCols = WIDE_COLS,
      wideRows: wideRowsProp = WIDE_ROWS,
      invaderLaneCount: invaderLaneCountProp = 3,
      spaceshipFilled,
      invaderAliveFilled,
      animationSpeed = 1,
      invaderStepsPerSpaceshipPhase = DEFAULT_INVADER_STEPS_PER_SPACESHIP_PHASE,
      className,
    },
    ref
  ) {
    const wideRows = clampWideRows(wideRowsProp)
    const invaderLaneCount = clampInvaderLaneCount(invaderLaneCountProp)
    const invaderStepsPerShipPhaseClamped = Math.max(
      1,
      Math.min(100, Math.round(invaderStepsPerSpaceshipPhase))
    )

    const layout = useMemo(() => {
      const vertOffset = computeVertOffset(wideRows)
      const blasterBaseRow = computeBlasterBaseRow(vertOffset)
      const spaceshipRowOffsets = buildSpaceshipRowOffsets(
        wideRows,
        spaceshipFilled,
        vertOffset
      )
      const laneOffsets = buildInvaderLaneRowOffsets(
        wideRows,
        invaderLaneCount,
        invaderAliveFilled,
        vertOffset,
        WIDE_INVADER_ROW_OFFSET
      )
      const phasePattern = buildInvaderPhasePattern(invaderLaneCount)
      const getInvaderRowOffset = makeInvaderRowOffsetGetter(
        laneOffsets,
        phasePattern
      )
      const { minR0: invaderMinR0, maxR0: invaderMaxR0 } =
        getSpriteRowBounds01(invaderAliveFilled)
      let minBlasterDy = 0
      let maxBlasterDy = 0
      for (const [, dy] of BLASTER_PIXELS) {
        minBlasterDy = Math.min(minBlasterDy, dy)
        maxBlasterDy = Math.max(maxBlasterDy, dy)
      }
      const collisionLayout: WideGridCollisionLayout = {
        vertOffset,
        invaderExtraOffset: WIDE_INVADER_ROW_OFFSET,
        invaderMinR0,
        invaderMaxR0,
        blasterBaseRow,
        minBlasterDy,
        maxBlasterDy,
        getInvaderRowOffset,
      }
      return {
        vertOffset,
        blasterBaseRow,
        spaceshipRowOffsets,
        getInvaderRowOffset,
        collisionLayout,
      }
    }, [wideRows, invaderLaneCount, spaceshipFilled, invaderAliveFilled])

    const wideBufRef = useRef<(string | null)[]>([])

    const { blasterCol, blasterRowOffset, invaders, spaceshipPhase, frameSeq } =
      useWideGridAnimation(
        wideCols,
        animationSpeed,
        layout.spaceshipRowOffsets,
        layout.collisionLayout,
        invaderStepsPerShipPhaseClamped
      )
    const shipPhaseMod = Math.max(1, layout.spaceshipRowOffsets.length)
    const spaceshipRowOffset =
      layout.spaceshipRowOffsets[spaceshipPhase % shipPhaseMod] ?? 0

    const wideGridPixels = useMemo(() => {
      const len = wideCols * wideRows
      if (wideBufRef.current.length !== len) {
        wideBufRef.current = new Array(len)
      }
      return getWideGridPixelData(
        pixelColor,
        spaceshipFilled,
        invaderAliveFilled,
        GRID4_FILLED,
        GRID5_FILLED,
        blasterCol,
        invaders,
        spaceshipRowOffset,
        blasterRowOffset,
        wideCols,
        wideRows,
        layout.vertOffset,
        layout.blasterBaseRow,
        layout.getInvaderRowOffset,
        wideBufRef.current
      )
    }, [
      pixelColor,
      spaceshipFilled,
      invaderAliveFilled,
      blasterCol,
      invaders,
      spaceshipRowOffset,
      blasterRowOffset,
      wideCols,
      wideRows,
      layout.vertOffset,
      layout.blasterBaseRow,
      layout.getInvaderRowOffset,
      frameSeq,
    ])

    useImperativeHandle(
      ref,
      () => ({
        getExportSnapshot: () => ({
          cols: wideCols,
          rows: wideRows,
          cellSize,
          pixelData: wideGridPixels.slice(),
        }),
      }),
      [wideCols, wideRows, cellSize, wideGridPixels]
    )

    const wideGridW = wideCols * cellSize
    const wideGridH = wideRows * cellSize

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
        aria-label={`Пиксельные инвейдеры, сетка ${wideCols}×${wideRows}`}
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
            rows={wideRows}
            cellSize={cellSize}
            pixelData={wideGridPixels}
            incremental
            drawVersion={frameSeq}
            ariaLabel={`Анимация инвейдеров ${wideCols}×${wideRows}`}
          />
        </div>
      </div>
    )
  }
)

PixelInvaders.displayName = 'PixelInvaders'
