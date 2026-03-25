export type GridCanvasProps = {
    cols: number;
    rows: number;
    cellSize: number;
    /** Длина cols*rows; null = выкл, иначе цвет */
    pixelData: (string | null)[];
    ariaLabel?: string;
    /**
     * Только для анимации: перерисовывать изменившиеся ячейки.
     * Требуется drawVersion — увеличивать каждый кадр при переиспользуемом буфере pixelData.
     */
    incremental?: boolean;
    drawVersion?: number;
};
export declare function GridCanvas({ cols, rows, cellSize, pixelData, ariaLabel, incremental, drawVersion, }: GridCanvasProps): import("react/jsx-runtime").JSX.Element;
