import type { Frame } from './types';
/** Побайтовое сравнение содержимого кадра (без учёта ссылки на объект). */
export declare function frameContentEqual(a: Frame, b: Frame): boolean;
/**
 * Если массив кадров по содержимому совпадает с предыдущим — возвращает прежнюю ссылку,
 * чтобы потребители (например эффект с зависимостью от imageFrames) не перезапускались зря.
 */
export declare function stabilizeFramesArray(prev: Frame[] | null, next: Frame[] | null): Frame[] | null;
