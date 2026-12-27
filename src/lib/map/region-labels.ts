import type { RegionName } from '../domain/regions.ts';

export type RegionLabel = { name: RegionName; x: number; y: number; align: 'start' | 'center' | 'end' };

/** Le nom de chaque région, là où il ne cache ni ses vignes ni ses voisines. */
export const regionLabels: readonly RegionLabel[] = [
	{ name: 'Champagne', x: 362, y: 84, align: 'center' },
	{ name: 'Alsace', x: 468, y: 146, align: 'end' },
	{ name: 'Loire', x: 228, y: 164, align: 'center' },
	{ name: 'Bourgogne', x: 418, y: 196, align: 'center' },
	{ name: 'Jura', x: 442, y: 238, align: 'start' },
	{ name: 'Savoie', x: 462, y: 290, align: 'start' },
	{ name: 'Rhône', x: 376, y: 336, align: 'end' },
	{ name: 'Bordelais', x: 154, y: 334, align: 'end' },
	{ name: 'Sud-Ouest', x: 168, y: 482, align: 'center' },
	{ name: 'Provence', x: 432, y: 464, align: 'center' },
	{ name: 'Languedoc-Roussillon', x: 340, y: 508, align: 'center' },
	{ name: 'Corse', x: 506, y: 403, align: 'center' }
];
