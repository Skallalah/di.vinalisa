import { computeBadges, type PlayedEvening } from './badges.ts';
import { issues } from './gazette.ts';
import type { TastingNote } from './tasting-note.ts';
import type { Wine } from './wine.ts';

export interface BottleFormat {
	name: string;
	/** Points à partir desquels on l'atteint. */
	from: number;
}

/** Le niveau d'un palais est un format de bouteille. */
export const bottleFormats: readonly BottleFormat[] = [
	{ name: 'Demie', from: 0 },
	{ name: 'Bouteille', from: 50 },
	{ name: 'Magnum', from: 125 },
	{ name: 'Jéroboam', from: 225 },
	{ name: 'Mathusalem', from: 350 },
	{ name: 'Salmanazar', from: 500 },
	{ name: 'Balthazar', from: 700 },
	{ name: 'Nabuchodonosor', from: 950 }
];

/** Barème provisoire : c'est le seul endroit à changer quand Lenny fixera le calcul. */
const points = { tasting: 10, note: 5, copper: 10, silver: 20, gold: 30 };
const capsulePoints = [points.copper, points.silver, points.gold];

/** Les capsules, les dégustations vécues et les fiches. Jamais le nombre de bouteilles. */
export function computeExperience(wines: readonly Wine[], notes: readonly TastingNote[], evenings: readonly PlayedEvening[]) {
	const capsules = computeBadges(wines, notes, evenings)
		// Une capsule à un seul palier vaut de l'or : les derniers paliers sont toujours les plus précieux.
		.flatMap(({ steps, level }) => capsulePoints.slice(-steps.length).slice(0, level))
		.reduce((sum, value) => sum + value, 0);
	return capsules + (issues.length + evenings.length) * points.tasting + notes.length * points.note;
}

export function findFormat(experience: number) {
	const index = bottleFormats.findLastIndex(({ from }) => experience >= from);
	const current = bottleFormats[index];
	const next: BottleFormat | undefined = bottleFormats[index + 1];
	return { index, current, progress: next ? (experience - current.from) / (next.from - current.from) : 1 };
}
