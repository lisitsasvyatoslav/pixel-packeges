import type { PixelGridExportSnapshot } from './gridExportCore';
export type PixelGridExportHandle = {
    getExportSnapshot: () => PixelGridExportSnapshot;
};
