/**
 * Хук анимации широкой сетки: один setState за кадр,
 * очередь взрывов вместо setTimeout, O(1) id для инвейдеров.
 */

import { useEffect, useRef, useState } from 'react'
import type { WideGridState } from './types'
import {
  BLASTER_START_COL,
  BLASTER_WIDTH,
  SPACESHIP_ROW_OFFSETS,
  SPACESHIP_MOVE_EVERY_FRAMES,
  INVADER_MOVE_EVERY,
  INVADER_SPAWN_EVERY_FRAMES,
  INVADER_WIDTH,
  BLASTER_MOVE_EVERY,
  EXPLODE_TO_5_MS,
  REMOVE_INVADER_MS,
  BLASTER_RESPAWN_MS,
} from './constants'

type PendingExplosion = { hitId: number; hitAt: number; spaceshipPhaseAtHit: number }
type BlasterRespawn = { at: number; rowOffset: number }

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
 */
export function useWideGridAnimation(
  wideCols: number,
  animationSpeed = 1
): WideGridState {
  const [state, setState] = useState<WideGridState>(() => getInitialWideGridState(wideCols))
  const stateRef = useRef(state)
  stateRef.current = state

  const nextInvaderIdRef = useRef(1)
  const pendingExplosionsRef = useRef<PendingExplosion[]>([])
  const blasterRespawnRef = useRef<BlasterRespawn | null>(null)
  const invaderFrameRef = useRef(0)
  const spawnFrameRef = useRef(0)
  const spaceshipFrameRef = useRef(0)
  const blasterFrameRef = useRef(0)

  useEffect(() => {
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
            rowOffset: SPACESHIP_ROW_OFFSETS[pe.spaceshipPhaseAtHit],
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

      // 3. Фаза корабля
      spaceshipFrameRef.current += spd
      while (spaceshipFrameRef.current >= SPACESHIP_MOVE_EVERY_FRAMES) {
        spaceshipFrameRef.current -= SPACESHIP_MOVE_EVERY_FRAMES
        spaceshipPhase = (spaceshipPhase + 1) % SPACESHIP_ROW_OFFSETS.length
      }

      // 4. Спавн и движение инвейдеров
      spawnFrameRef.current += spd
      while (spawnFrameRef.current >= INVADER_SPAWN_EVERY_FRAMES) {
        spawnFrameRef.current -= INVADER_SPAWN_EVERY_FRAMES
        const id = nextInvaderIdRef.current++
        invaders = [...invaders, { id, col: wideCols, state: 'alive' as const }]
      }
      invaderFrameRef.current += spd
      while (invaderFrameRef.current >= INVADER_MOVE_EVERY) {
        invaderFrameRef.current -= INVADER_MOVE_EVERY
        invaders = invaders
          .map((inv) => (inv.state === 'alive' ? { ...inv, col: inv.col - 1 } : inv))
          .filter((inv) => inv.col + INVADER_WIDTH >= 0)
      }

      // 5. Бластер: движение и коллизия
      if (blasterCol !== null) {
        let bCol = blasterCol
        blasterFrameRef.current += spd
        while (blasterFrameRef.current >= BLASTER_MOVE_EVERY) {
          blasterFrameRef.current -= BLASTER_MOVE_EVERY
          const nextCol: number =
            bCol + 1 > wideCols ? BLASTER_START_COL : bCol + 1
          const hitInvader = invaders.find(
            (inv) =>
              inv.state === 'alive' &&
              nextCol + BLASTER_WIDTH > inv.col &&
              nextCol < inv.col + INVADER_WIDTH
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
  }, [wideCols, animationSpeed])

  return state
}
