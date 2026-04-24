import { type PixelGridExportSnapshot } from './gridExportCore';
/**
 * Статичный слой (ячейки без изменений относительно 1-го уникального кадра) +
 * меняющиеся ячейки: SMIL animate fill по тому же расписанию, что и раньше opacity-слои.
 */
export declare function buildAnimatedGridSvg(frames: PixelGridExportSnapshot[], frameDelayMs: number): string | null;
