import type { Scale } from './robe.ts';
import type { WineColor } from './wine.ts';

/** Ce que l'on ressent en bouche, de 1 à 5. */
export interface Palate {
	body: Scale;
	tannins: Scale;
	alcohol: Scale;
	acidity: Scale;
	sugar: Scale;
	length: Scale;
}

export interface PalateAxis {
	key: keyof Palate;
	label: string;
	lowLabel: string;
	highLabel: string;
}

const axes: readonly PalateAxis[] = [
	{ key: 'body', label: 'Corps', lowLabel: 'Léger', highLabel: 'Puissant' },
	{ key: 'tannins', label: 'Tanins', lowLabel: 'Souples', highLabel: 'Marqués' },
	{ key: 'alcohol', label: 'Alcool', lowLabel: 'Faible', highLabel: 'Élevé' },
	{ key: 'length', label: 'Longueur', lowLabel: 'Courte', highLabel: 'Longue' },
	{ key: 'sugar', label: 'Sucre', lowLabel: 'Sec', highLabel: 'Doux' },
	{ key: 'acidity', label: 'Acidité', lowLabel: 'Douce', highLabel: 'Vive' }
];

/** On ne juge pas les tanins d'un blanc. */
export const palateAxes = (color: WineColor): readonly PalateAxis[] =>
	color === 'red' ? axes : axes.filter((axis) => axis.key !== 'tannins');

export const neutralPalate: Palate = { body: 3, tannins: 3, alcohol: 3, acidity: 3, sugar: 2, length: 3 };
