export type ImageFit = 'contain' | 'cover' | 'stretch';
export type ImageDither = 'none' | 'bayer4';
export type ImageMode = 'color' | 'mono' | 'binary';
export type Frame = {
    rows: number;
    cols: number;
    stripCols: number;
    intensity: Uint8ClampedArray;
    rgb?: Uint8ClampedArray;
};
