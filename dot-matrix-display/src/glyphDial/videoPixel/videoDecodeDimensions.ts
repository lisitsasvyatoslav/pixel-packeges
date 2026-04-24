/** Даунскейл под размер матрицы: меньше px/ячейку → быстрее drawImage + семпл без смены fps анимации. */
export function decodeDimensionsForGrid(
  vw: number,
  vh: number,
  cols: number,
  rows: number,
  L: { maxDecodeWidth: number; maxDecodeHeight: number }
): { cw: number; ch: number } {
  const pxPerCell = 4
  const minSide = 80
  const capW = Math.min(L.maxDecodeWidth, Math.max(minSide, cols * pxPerCell))
  const capH = Math.min(L.maxDecodeHeight, Math.max(minSide, rows * pxPerCell))
  const s = Math.min(capW / vw, capH / vh, 1)
  return {
    cw: Math.max(1, Math.floor(vw * s)),
    ch: Math.max(1, Math.floor(vh * s)),
  }
}
