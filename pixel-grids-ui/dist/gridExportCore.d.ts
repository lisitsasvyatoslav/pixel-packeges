/** Снимок сетки для экспорта (как у GridCanvas). */
export type PixelGridExportSnapshot = {
    cols: number;
    rows: number;
    cellSize: number;
    pixelData: (string | null)[];
};
export declare function gridLayoutMetrics(cols: number, rows: number, cellSize: number): {
    w: number;
    h: number;
    cellW: number;
    cellH: number;
    dotRx: number;
    dotRy: number;
};
export declare function escSvgAttr(s: string): string;
export declare function fmtPathNum(v: number): string;
/** Замкнутый контур эллипса в начале координат — для `<use transform="translate(cx,cy)">`. */
export declare function ellipseGlyphPathD(rx: number, ry: number): string;
/** Только эллипсы (без фона и корня svg). */
export declare function buildGridEllipsesInner(s: PixelGridExportSnapshot): string;
/**
 * Тот же вид, что у эллипсов, но по одному `<path>` на цвет — меньше узлов DOM и быстрее анимация.
 */
export declare function buildGridPathsInner(s: PixelGridExportSnapshot): string;
/**
 * Как buildGridPathsInner, но только для ячеек с линейными индексами `row * cols + col`.
 * Пустой список — пустая строка (для слоя только с «живыми» пикселями в анимации).
 */
export declare function buildGridPathsForIndices(s: PixelGridExportSnapshot, indices: Iterable<number>): string;
/** Полный SVG один кадр. */
export declare function buildGridPixelSvg(s: PixelGridExportSnapshot): string;
/** Растр 1:1 с логическим размером сетки (для GIF). */
export declare function drawGridSnapshotToCanvas(s: PixelGridExportSnapshot): HTMLCanvasElement;
