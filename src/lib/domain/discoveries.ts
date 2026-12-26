import { findGrapes, findKnownAromas, findRegions } from './badges.ts';
import type { TastingNote } from './tasting-note.ts';
import type { Wine } from './wine.ts';

export interface BottleFormat {
	name: string;
	/** « le Magnum », « la Demie » */
	withArticle: string;
	/** Contenance, en bouteilles de 75 cl. */
	bottles: number;
	/** Nombre de découvertes à partir duquel on l'atteint. */
	from: number;
}

/** Le niveau d'un palais est un format de bouteille : il mesure ce qu'on a découvert, pas ce qu'on a bu. */
export const bottleFormats: readonly BottleFormat[] = [
	{ name: 'Demie', withArticle: 'la Demie', bottles: 0.5, from: 0 },
	{ name: 'Bouteille', withArticle: 'la Bouteille', bottles: 1, from: 10 },
	{ name: 'Magnum', withArticle: 'le Magnum', bottles: 2, from: 25 },
	{ name: 'Jéroboam', withArticle: 'le Jéroboam', bottles: 4, from: 45 },
	{ name: 'Mathusalem', withArticle: 'le Mathusalem', bottles: 8, from: 70 },
	{ name: 'Salmanazar', withArticle: 'le Salmanazar', bottles: 12, from: 100 },
	{ name: 'Balthazar', withArticle: 'le Balthazar', bottles: 16, from: 140 },
	{ name: 'Nabuchodonosor', withArticle: 'le Nabuchodonosor', bottles: 20, from: 190 }
];

/** Une bouteille huit fois plus grande est deux fois plus haute. */
export const heightOf = ({ bottles }: BottleFormat) => Math.cbrt(bottles);

export function countDiscoveries(wines: readonly Wine[], notes: readonly TastingNote[]) {
	const appellations = new Set(wines.flatMap(({ appellation }) => appellation?.trim().toLowerCase() ?? []));
	const counts = {
		regions: findRegions(wines).size,
		appellations: appellations.size,
		grapes: findGrapes(wines).size,
		aromas: findKnownAromas(notes).size,
		robes: new Set(notes.map(({ robe }) => robe.hue)).size
	};
	return { ...counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0) };
}

export function findFormat(total: number) {
	const index = bottleFormats.findLastIndex(({ from }) => total >= from);
	const current = bottleFormats[index];
	const next: BottleFormat | undefined = bottleFormats[index + 1];
	return {
		index,
		current,
		next,
		remaining: next ? next.from - total : 0,
		progress: next ? (total - current.from) / (next.from - current.from) : 1
	};
}
