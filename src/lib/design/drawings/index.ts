import { objects } from './objects.ts';
import { franceLand, franceVines, italyLand } from './outlines.ts';
import { leafLayers, type Sketch } from './pen.ts';

export type { Layer, LayerKind, Sketch } from './pen.ts';

const lands = {
	france: { box: [0, 0, 156, 160], layers: [['shape', franceLand], ['solid', franceVines]] },
	italie: { box: [0, 0, 136, 160], layers: [['shape', italyLand], ...leafLayers(50, 62, -38, 30)] }
} satisfies Record<string, Sketch>;

/** Les dessins de Di.Vinalisa : les nôtres, tous de la même main. */
export const drawings = { ...objects, ...lands };
export type DrawingName = keyof typeof drawings;
