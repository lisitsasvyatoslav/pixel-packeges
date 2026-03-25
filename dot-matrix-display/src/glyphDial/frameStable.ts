import type { Frame } from './types'

/** Побайтовое сравнение содержимого кадра (без учёта ссылки на объект). */
export function frameContentEqual(a: Frame, b: Frame): boolean {
  if (a === b) return true
  if (a.rows !== b.rows || a.cols !== b.cols || a.stripCols !== b.stripCols) return false
  const ia = a.intensity
  const ib = b.intensity
  if (ia.length !== ib.length) return false
  for (let i = 0; i < ia.length; i++) {
    if (ia[i] !== ib[i]) return false
  }
  return true
}

/**
 * Если массив кадров по содержимому совпадает с предыдущим — возвращает прежнюю ссылку,
 * чтобы потребители (например эффект с зависимостью от imageFrames) не перезапускались зря.
 */
export function stabilizeFramesArray(
  prev: Frame[] | null,
  next: Frame[] | null
): Frame[] | null {
  if (next === null) return null
  if (prev === null || prev.length !== next.length) return next
  for (let i = 0; i < prev.length; i++) {
    if (!frameContentEqual(prev[i]!, next[i]!)) return next
  }
  return prev
}
