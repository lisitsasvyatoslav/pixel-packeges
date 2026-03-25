/**
 * Хук анимации широкой сетки: один setState за кадр,
 * очередь взрывов вместо setTimeout, O(1) id для инвейдеров.
 */
import type { WideGridState } from './types';
/**
 * @param animationSpeed Множитель скорости (1 = по умолчанию). Корабль, бластер, инвейдеры и тайминги взрывов ускоряются пропорционально.
 */
export declare function useWideGridAnimation(wideCols: number, animationSpeed?: number): WideGridState;
