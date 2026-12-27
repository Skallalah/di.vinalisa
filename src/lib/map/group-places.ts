import { appellationKey } from '../domain/collection.ts';
import type { GroupProgress } from '../domain/progress.ts';
import { appellationPoints } from './appellations.ts';

/** Les sous-régions dont aucune AOC n'est située : leur centre, projeté comme les AOC. */
const centers: Readonly<Record<string, readonly [number, number]>> = {
	Beaujolais: [384, 283],
	'Côte des Bars': [379, 179],
	'Alpes-Maritimes': [486, 408],
	'Alpes-de-Haute-Provence': [430, 407],
	Bugey: [423, 299],
	'Haut-Poitou': [219, 248]
};

/** Le milieu d'une sous-région sur la carte. */
export function groupPlace({ title, appellations }: Pick<GroupProgress, 'title' | 'appellations'>): readonly [number, number] | undefined {
	const points = appellations.map(({ name }) => appellationPoints[appellationKey(name)]).filter(Boolean);
	if (!points.length) return centers[title];
	const middle = (at: 0 | 1) => points.reduce((sum, point) => sum + point[at], 0) / points.length;
	return [middle(0), middle(1)];
}
