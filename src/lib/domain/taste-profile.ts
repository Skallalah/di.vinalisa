import { normalizeGrape } from './collection.ts';
import type { Palate } from './palate.ts';
import type { Scale } from './robe.ts';
import type { TastingNote } from './tasting-note.ts';
import type { Wine, WineColor } from './wine.ts';

export interface Taste {
	color: WineColor;
	/** Nombre de vins aimés dont ce goût est la moyenne. */
	count: number;
	palate: Palate;
}

/** Le vin idéal : la moyenne des vins notés 4 ou plus, dans la couleur la plus aimée. */
export function findTaste(notes: readonly TastingNote[]): Taste | undefined {
	const loved = notes.filter(({ rating }) => rating >= 4);
	const byColor = (color: WineColor) => loved.filter((note) => note.color === color);
	const [red, white] = [byColor('red'), byColor('white')];
	const chosen = white.length > red.length ? white : red;
	if (chosen.length < 2) return undefined;
	const palate = { ...chosen[0].palate };
	for (const key of Object.keys(palate) as (keyof Palate)[]) {
		const sum = chosen.reduce((total, note) => total + note.palate[key], 0);
		palate[key] = Math.round(sum / chosen.length) as Scale;
	}
	return { color: chosen[0].color, count: chosen.length, palate };
}

export function countGrapes(wines: readonly Wine[]) {
	const counts = new Map<string, number>();
	for (const { grapes } of wines)
		for (const name of new Set(grapes.map((grape) => normalizeGrape(grape.name)))) counts.set(name, (counts.get(name) ?? 0) + 1);
	return [...counts]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fr'));
}
