/** Типы состояния анимации широкой сетки. */

export type WideInvaderState = 'alive' | 'exploding4' | 'exploding5'

export type WideInvader = {
  id: number
  col: number
  state: WideInvaderState
}

/** Единый state анимации широкой сетки — один setState за кадр. */
export type WideGridState = {
  blasterCol: number | null
  blasterRowOffset: number
  invaders: WideInvader[]
  spaceshipPhase: number
  /** Счётчик кадров (для инкрементальной отрисовки canvas при переиспользуемом буфере). */
  frameSeq: number
}

/**
 * Параметры коллизии бластер ↔ живой инвейдер в тех же координатах сетки, что и `getWideGridPixelData`.
 */
export type WideGridCollisionLayout = {
  vertOffset: number
  invaderExtraOffset: number
  invaderMinR0: number
  invaderMaxR0: number
  blasterBaseRow: number
  minBlasterDy: number
  maxBlasterDy: number
  getInvaderRowOffset: (id: number) => number
}
