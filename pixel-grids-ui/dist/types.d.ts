/** Типы состояния анимации широкой сетки. */
export type WideInvaderState = 'alive' | 'exploding4' | 'exploding5';
export type WideInvader = {
    id: number;
    col: number;
    state: WideInvaderState;
};
/** Единый state анимации широкой сетки — один setState за кадр. */
export type WideGridState = {
    blasterCol: number | null;
    blasterRowOffset: number;
    invaders: WideInvader[];
    spaceshipPhase: number;
    /** Счётчик кадров (для инкрементальной отрисовки canvas при переиспользуемом буфере). */
    frameSeq: number;
};
