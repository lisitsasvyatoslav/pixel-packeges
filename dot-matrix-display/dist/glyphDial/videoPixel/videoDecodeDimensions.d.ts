/** Даунскейл под размер матрицы: меньше px/ячейку → быстрее drawImage + семпл без смены fps анимации. */
export declare function decodeDimensionsForGrid(vw: number, vh: number, cols: number, rows: number, L: {
    maxDecodeWidth: number;
    maxDecodeHeight: number;
}): {
    cw: number;
    ch: number;
};
