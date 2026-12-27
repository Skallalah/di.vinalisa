import { computeBadges, type PlayedEvening } from './badges.ts';
import { booklets } from './booklets.ts';
import type { TastingNote } from './tasting-note.ts';
import type { Wine } from './wine.ts';

export interface BottleFormat {
	name: string;
	/** Contenance, en bouteilles de 75 cl. */
	bottles: number;
	/** Points à partir desquels on l'atteint. */
	from: number;
}

/** Le niveau d'un palais est un format de bouteille. */
export const bottleFormats: readonly BottleFormat[] = [
	{ name: 'Demie', bottles: 0.5, from: 0 },
	{ name: 'Bouteille', bottles: 1, from: 50 },
	{ name: 'Magnum', bottles: 2, from: 125 },
	{ name: 'Jéroboam', bottles: 4, from: 225 },
	{ name: 'Mathusalem', bottles: 8, from: 350 },
	{ name: 'Salmanazar', bottles: 12, from: 500 },
	{ name: 'Balthazar', bottles: 16, from: 700 },
	{ name: 'Nabuchodonosor', bottles: 20, from: 950 }
];

/** Une bouteille huit fois plus grande est deux fois plus haute. */
export const heightOf = ({ bottles }: BottleFormat) => Math.cbrt(bottles);

/** « 37,5 cl », « 1,5 l » */
export function capacityOf({ bottles }: BottleFormat) {
	const centiliters = bottles * 75;
	return centiliters < 100 ? `${centiliters.toLocaleString('fr')}\u00a0cl` : `${(centiliters / 100).toLocaleString('fr')}\u00a0l`;
}

/** Barème provisoire : c'est le seul endroit à changer quand Lenny fixera le calcul. */
const points = { tasting: 10, note: 5, copper: 10, silver: 20, gold: 30 };
const capsulePoints = [points.copper, points.silver, points.gold];

/** Les capsules, les dégustations vécues et les fiches. Jamais le nombre de bouteilles. */
export function computeExperience(wines: readonly Wine[], notes: readonly TastingNote[], evenings: readonly PlayedEvening[]) {
	const capsules = computeBadges(wines, notes, evenings)
		// Une capsule à un seul palier vaut de l'or : les derniers paliers sont toujours les plus précieux.
		.flatMap(({ steps, level }) => capsulePoints.slice(-steps.length).slice(0, level))
		.reduce((sum, value) => sum + value, 0);
	return capsules + (booklets.length + evenings.length) * points.tasting + notes.length * points.note;
}

export function findFormat(experience: number) {
	const index = bottleFormats.findLastIndex(({ from }) => experience >= from);
	const current = bottleFormats[index];
	const next: BottleFormat | undefined = bottleFormats[index + 1];
	return { index, current, progress: next ? (experience - current.from) / (next.from - current.from) : 1 };
}
