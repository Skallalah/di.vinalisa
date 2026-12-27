import { normalizeGrape, normalizeRegion } from './collection.ts';
import { colorOf } from './evening.ts';
import { regionNames } from './regions.ts';
import { seededRandom, shuffle } from './seeded-random.ts';
import type { Wine, WineColor } from './wine.ts';

/** Des cépages assez connus pour qu'un pari ait du sens. */
export const famousGrapes: Record<WineColor, readonly string[]> = {
	red: ['Pinot noir', 'Syrah', 'Merlot', 'Cabernet franc', 'Cabernet Sauvignon', 'Gamay', 'Grenache', 'Mourvèdre', 'Malbec'],
	white: ['Chardonnay', 'Sauvignon blanc', 'Chenin blanc', 'Riesling', 'Viognier', 'Sémillon', 'Gewurztraminer', 'Savagnin']
};
const earliestVintage = 2012;

export interface GuessOptions {
	/** Vide quand l'information du vin manque : ce pari n'est pas proposé. */
	regions: readonly string[];
	grapes: readonly string[];
	vintages: readonly number[];
}

export function guessOptions(wine: Wine, seed: string): GuessOptions {
	const random = seededRandom(`${seed}/${wine.id}`);
	const fourWith = (answers: readonly string[], others: readonly string[]) =>
		shuffle([...answers, ...shuffle(others.filter((name) => !answers.includes(name)), random)].slice(0, 4), random);
	// Un cépage secondaire rapporte un point : l'un d'eux a sa place parmi les réponses.
	const grapes = [...wine.grapes].sort((a, b) => Number(b.isDominant) - Number(a.isDominant)).map(({ name }) => normalizeGrape(name));
	const latest = Math.max(new Date().getFullYear(), wine.vintage ?? 0);
	const first = Math.min(earliestVintage, (wine.vintage ?? earliestVintage) - 3);
	return {
		regions: wine.region ? fourWith([normalizeRegion(wine.region)], regionNames) : [],
		grapes: grapes.length ? fourWith([...new Set(grapes)].slice(0, 2), famousGrapes[colorOf(wine)]) : [],
		vintages: wine.vintage ? Array.from({ length: latest - first + 1 }, (_, index) => first + index) : []
	};
}

/** Les paris que la table ne pourra pas faire sur ce vin, faute d'information. */
export const missingBets = ({ region, grapes, vintage }: Wine): string[] => [
	...(region ? [] : ['région']),
	...(grapes.length ? [] : ['cépage']),
	...(vintage ? [] : ['millésime'])
];
