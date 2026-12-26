import type { WineColor } from './wine.ts';

export type Scale = 1 | 2 | 3 | 4 | 5;

export type RobeHue =
	| 'pourpre' | 'grenat' | 'rubis' | 'tuile'
	| 'argente' | 'jaune-pale' | 'jaune-or' | 'ambre';

export interface Robe {
	hue: RobeHue;
	intensity: Scale;
	clarity: Scale;
	viscosity: Scale;
}

/** Ce que le verre doit montrer. Opacité, trouble et larmes vont de 0 à 1. */
export interface RobeAppearance {
	colorHex: string;
	opacity: number;
	haze: number;
	legs: number;
}

export interface RobeHueOption {
	id: RobeHue;
	label: string;
	colorHex: string;
}

/** Du vin le plus jeune au plus évolué. */
export const robeHues: Record<WineColor, readonly RobeHueOption[]> = {
	red: [
		{ id: 'pourpre', label: 'Pourpre', colorHex: '#5c1130' },
		{ id: 'grenat', label: 'Grenat', colorHex: '#913438' },
		{ id: 'rubis', label: 'Rubis', colorHex: '#b84949' },
		{ id: 'tuile', label: 'Tuilé', colorHex: '#ad603d' }
	],
	white: [
		{ id: 'argente', label: 'Argenté', colorHex: '#f0edbb' },
		{ id: 'jaune-pale', label: 'Jaune pâle', colorHex: '#f6e8a5' },
		{ id: 'jaune-or', label: 'Jaune or', colorHex: '#eabd3e' },
		{ id: 'ambre', label: 'Ambré', colorHex: '#bf782e' }
	]
};

export function colorOfHue(hue: RobeHue): WineColor {
	return robeHues.red.some((option) => option.id === hue) ? 'red' : 'white';
}

export function computeRobeAppearance(robe: Robe): RobeAppearance {
	const color = colorOfHue(robe.hue);
	const { colorHex } = robeHues[color].find((option) => option.id === robe.hue)!;
	const [palest, deepest] = color === 'red' ? [0.45, 0.97] : [0.14, 0.62];
	const progress = (step: Scale) => (step - 1) / 4;
	return {
		colorHex,
		opacity: palest + (deepest - palest) * progress(robe.intensity),
		haze: 1 - progress(robe.clarity),
		legs: progress(robe.viscosity)
	};
}
