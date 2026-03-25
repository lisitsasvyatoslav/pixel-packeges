export type ImageFit = 'contain' | 'cover' | 'stretch'
export type ImageDither = 'none' | 'bayer4'
export type ImageMode = 'color' | 'mono' | 'binary'

export type Frame = {
  rows: number
  cols: number
  stripCols: number
  intensity: Uint8ClampedArray // 0..255 per cell, length rows * stripCols
  rgb?: Uint8ClampedArray // optional, 3 bytes per cell, length rows * stripCols * 3
}
