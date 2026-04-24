/**
 * Хук анимации широкой сетки: один setState за кадр,
 * очередь взрывов вместо setTimeout, O(1) id для инвейдеров.
 */

import { useEffect, useRef, useState } from 'react'
import type { WideGridCollisionLayout, WideGridState, WideInvader } from './types'
import {
  BLASTER_START_COL,
  BLASTER_WIDTH,
  SPACESHIP_ROW_OFFSETS,
  DEFAULT_INVADER_STEPS_PER_SPACESHIP_PHASE,
  INVADER_MOVE_EVERY,
  INVADER_SPAWN_EVERY_FRAMES,
  INVADER_WIDTH,
  BLASTER_MOVE_EVERY,
  EXPLODE_TO_5_MS,
  REMOVE_INVADER_MS,
  BLASTER_RESPAWN_MS,
} from './constants'

function resolveSpaceshipRowOffsets(
  offsets: readonly number[] | undefined
): readonly number[] {
  return offsets && offsets.length > 0 ? offsets : SPACESHIP_ROW_OFFSETS
}

type PendingExplosion = { hitId: number; hitAt: number; spaceshipPhaseAtHit: number }
type BlasterRespawn = { at: number; rowOffset: number }

function blasterInvaderOverlapY(
  inv: WideInvader,
  blasterRowOffset: number,
  layout: WideGridCollisionLayout
): boolean {
  const rowOff = layout.getInvaderRowOffset(inv.id)
  const invTop =
    layout.vertOffset +
    layout.invaderExtraOffset +
    rowOff +
    layout.invaderMinR0
  const invBottom =
    layout.vertOffset +
    layout.invaderExtraOffset +
    rowOff +
    layout.invaderMaxR0
  const blastTop =
    layout.blasterBaseRow + blasterRowOffset + layout.minBlasterDy
  const blastBottom =
    layout.blasterBaseRow + blasterRowOffset + layout.maxBlasterDy
  return blastBottom >= invTop && blastTop <= invBottom
}

/** Среди пересечений с бластером — инвейдер с минимальным `col` (ближе всего к кораблю слева); при равенстве — меньший `id`. */
function pickInvaderHitClosestToShip(
  invaders: WideInvader[],
  nextCol: number,
  blasterRowOffset: number,
  collisionLayout: WideGridCollisionLayout
): WideInvader | undefined {
  let best: WideInvader | undefined
  for (const inv of invaders) {
    if (inv.state !== 'alive') continue
    if (nextCol + BLASTER_WIDTH <= inv.col) continue
    if (nextCol >= inv.col + INVADER_WIDTH) continue
    if (!blasterInvaderOverlapY(inv, blasterRowOffset, collisionLayout)) continue
    if (
      !best ||
      inv.col < best.col ||
      (inv.col === best.col && inv.id < best.id)
    ) {
      best = inv
    }
  }
  return best
}

function getInitialWideGridState(wideCols: number): WideGridState {
  return {
    blasterCol: BLASTER_START_COL,
    blasterRowOffset: 0,
    invaders: [{ id: 0, col: wideCols, state: 'alive' }],
    spaceshipPhase: 0,
    frameSeq: 0,
  }
}

/**
 * @param animationSpeed Множитель скорости (1 = по умолчанию). Корабль, бластер, инвейдеры и тайминги взрывов ускоряются пропорционально.
 * @param spaceshipRowOffsets Смещения корабля по строкам за один полный цикл фаз (длина = число фаз `spaceshipPhase`).
 * @param collisionLayout Геометрия коллизии в строках сетки (как у `getWideGridPixelData`).
 * @param invaderStepsPerSpaceshipPhase После стольких шагов конвоя инвейдеров сдвигается одна фаза корабля по вертикали (≥1).
 */
export function useWideGridAnimation(
  wideCols: number,
  animationSpeed = 1,
  spaceshipRowOffsets: readonly number[] = SPACESHIP_ROW_OFFSETS,
  collisionLayout: WideGridCollisionLayout,
  invaderStepsPerSpaceshipPhase: number = DEFAULT_INVADER_STEPS_PER_SPACESHIP_PHASE
): WideGridState {
  const [state, setState] = useState<WideGridState>(() => getInitialWideGridState(wideCols))
  const stateRef = useRef(state)
  stateRef.current = state

  const nextInvaderIdRef = useRef(1)
  const pendingExplosionsRef = useRef<PendingExplosion[]>([])
  const blasterRespawnRef = useRef<BlasterRespawn | null>(null)
  const invaderFrameRef = useRef(0)
  const spawnFrameRef = useRef(0)
  const blasterFrameRef = useRef(0)
  const shipPhaseStrideAccumRef = useRef(0)

  useEffect(() => {
    const shipOffsets = resolveSpaceshipRowOffsets(spaceshipRowOffsets)
    const shipPhaseLen = Math.max(1, shipOffsets.length)

    const initialState = getInitialWideGridState(wideCols)
    stateRef.current = initialState
    setState(initialState)
    nextInvaderIdRef.current = 1
    pendingExplosionsRef.current = []
    blasterRespawnRef.current = null
    invaderFrameRef.current = 0
    spawnFrameRef.current = 0
    blasterFrameRef.current = 0
    shipPhaseStrideAccumRef.current = 0

    const shipStride = Math.max(
      1,
      Math.min(100, Math.round(invaderStepsPerSpaceshipPhase))
    )

    let rafId: number
    const spd = Math.max(0.1, Math.min(animationSpeed, 10))
    const tick = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick)
        return
      }
      const now = Date.now()
      const prev = stateRef.current
      let invaders = [...prev.invaders]
      let blasterCol = prev.blasterCol
      let blasterRowOffset = prev.blasterRowOffset
      let spaceshipPhase = prev.spaceshipPhase

      // 1. Очередь взрывов: 120ms → exploding5, 200ms → удаление + запланировать респавн бластера
      const pending = pendingExplosionsRef.current
      for (const pe of pending) {
        const dt = now - pe.hitAt
        if (dt >= REMOVE_INVADER_MS / spd) {
          invaders = invaders.filter((inv) => inv.id !== pe.hitId)
          blasterRespawnRef.current = {
            at: pe.hitAt + BLASTER_RESPAWN_MS / spd,
            rowOffset:
              shipOffsets[pe.spaceshipPhaseAtHit % shipPhaseLen] ?? 0,
          }
        } else if (dt >= EXPLODE_TO_5_MS / spd) {
          invaders = invaders.map((inv) =>
            inv.id === pe.hitId ? { ...inv, state: 'exploding5' as const } : inv
          )
        }
      }
      pendingExplosionsRef.current = pending.filter(
        (pe) => now - pe.hitAt < REMOVE_INVADER_MS / spd
      )

      // 2. Респавн бластера через 400ms после попадания
      const respawn = blasterRespawnRef.current
      if (respawn && now >= respawn.at) {
        blasterCol = BLASTER_START_COL
        blasterRowOffset = respawn.rowOffset
        blasterRespawnRef.current = null
      }

      // 3–4. Спавн и движение инвейдеров; фаза корабля по вертикали — на каждый шаг сетки инвейдеров (синхрон с «конвоем»)
      spawnFrameRef.current += spd
      while (spawnFrameRef.current >= INVADER_SPAWN_EVERY_FRAMES) {
        spawnFrameRef.current -= INVADER_SPAWN_EVERY_FRAMES
        const id = nextInvaderIdRef.current++
        invaders = [...invaders, { id, col: wideCols, state: 'alive' as const }]
      }
      invaderFrameRef.current += spd
      while (invaderFrameRef.current >= INVADER_MOVE_EVERY) {
        invaderFrameRef.current -= INVADER_MOVE_EVERY
        /* Живые и «взрывающиеся» едут с конвоем; иначе взрыв висел бы на месте в мировых координатах. */
        invaders = invaders
          .map((inv) =>
            inv.state === 'alive' ||
            inv.state === 'exploding4' ||
            inv.state === 'exploding5'
              ? { ...inv, col: inv.col - 1 }
              : inv
          )
          .filter((inv) => inv.col + INVADER_WIDTH >= 0)
        shipPhaseStrideAccumRef.current += 1
        while (shipPhaseStrideAccumRef.current >= shipStride) {
          shipPhaseStrideAccumRef.current -= shipStride
          spaceshipPhase = (spaceshipPhase + 1) % shipPhaseLen
        }
      }

      // 5. Бластер: движение и коллизия
      if (blasterCol !== null) {
        let bCol = blasterCol
        blasterFrameRef.current += spd
        while (blasterFrameRef.current >= BLASTER_MOVE_EVERY) {
          blasterFrameRef.current -= BLASTER_MOVE_EVERY
          const nextCol: number =
            bCol + 1 > wideCols ? BLASTER_START_COL : bCol + 1
          const hitInvader = pickInvaderHitClosestToShip(
            invaders,
            nextCol,
            blasterRowOffset,
            collisionLayout
          )
          if (hitInvader) {
            blasterCol = null
            invaders = invaders.map((inv) =>
              inv.id === hitInvader.id ? { ...inv, state: 'exploding4' as const } : inv
            )
            pendingExplosionsRef.current.push({
              hitId: hitInvader.id,
              hitAt: now,
              spaceshipPhaseAtHit: spaceshipPhase,
            })
            break
          }
          bCol = nextCol
          blasterCol = nextCol
        }
      } else {
        blasterFrameRef.current = 0
      }

      const newState: WideGridState = {
        blasterCol,
        blasterRowOffset,
        invaders,
        spaceshipPhase,
        frameSeq: prev.frameSeq + 1,
      }
      stateRef.current = newState
      setState(newState)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [
    wideCols,
    animationSpeed,
    spaceshipRowOffsets,
    collisionLayout,
    invaderStepsPerSpaceshipPhase,
  ])

  return state
}
