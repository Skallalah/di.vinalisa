import { findAroma } from './aromas.ts';
import { normalizeGrape, normalizeRegion } from './collection.ts';
import { finishLength } from './finish.ts';
import { regionNames, type RegionName } from './regions.ts';
import type { TastingNote } from './tasting-note.ts';
import type { Wine } from './wine.ts';

export type BadgeId =
	| 'regions' | 'grapes' | 'colors' | 'vintages' | 'blend' | 'island'
	| 'aromas' | 'robes' | 'finish' | 'ratings' | 'evening' | 'blind';

export type BadgeMetal = 'copper' | 'silver' | 'gold';

export interface Badge {
	id: BadgeId;
	title: string;
	/** Ce qu'il faut faire pour le prochain palier, ou ce qui a été fait. */
	description: string;
	count: number;
	/** Le palier visé, ou le dernier une fois tous atteints. */
	goal: number;
	steps: readonly number[];
	/** Nombre de paliers atteints. */
	level: number;
	metal: BadgeMetal | null;
	isComplete: boolean;
}

/** Ce que les badges retiennent d'une soirée finie. */
export interface PlayedEvening {
	grapesFound: number;
}

interface BadgeRule {
	id: BadgeId;
	title: string;
	describe: (goal: number) => string;
	steps: readonly number[];
	count: (wines: readonly Wine[], notes: readonly TastingNote[], evenings: readonly PlayedEvening[]) => number;
}

const countDistinct = (values: Iterable<unknown>) => new Set(values).size;

export const findRegions = (wines: readonly Wine[]): Set<RegionName> => {
	const known = new Set<string>(regionNames);
	return new Set(
		wines.flatMap(({ region }) => (region ? [normalizeRegion(region)] : [])).filter((name) => known.has(name))
	) as Set<RegionName>;
};
export const findGrapes = (wines: readonly Wine[]) =>
	new Set(wines.flatMap(({ grapes }) => grapes.map(({ name }) => normalizeGrape(name))));
export const findKnownAromas = (notes: readonly TastingNote[]) =>
	new Set(notes.flatMap(({ aromas }) => aromas).filter((id) => findAroma(id)));

function countVintages(wines: readonly Wine[]) {
	const vintages = new Map<string, Set<number>>();
	for (const { appellation, vintage } of wines) {
		if (!appellation || !vintage) continue;
		vintages.set(appellation, (vintages.get(appellation) ?? new Set()).add(vintage));
	}
	return Math.max(0, ...[...vintages.values()].map((years) => years.size));
}

const rules: readonly BadgeRule[] = [
	{
		id: 'regions', title: 'Tour de France', steps: [3, 6, 12],
		describe: (goal) => (goal === 12 ? 'Goûter un vin de chacune des douze régions.' : `Goûter des vins de ${goal} régions.`),
		count: (wines) => findRegions(wines).size
	},
	{
		id: 'grapes', title: 'Grappillage', steps: [5, 10, 20],
		describe: (goal) => `Rencontrer ${goal} cépages différents.`,
		count: (wines) => findGrapes(wines).size
	},
	{
		id: 'colors', title: 'Trois couleurs', steps: [3],
		describe: () => 'Goûter un rouge, un blanc et des bulles.',
		count: (wines) => countDistinct(wines.map(({ type }) => type))
	},
	{
		id: 'vintages', title: 'Remonter le temps', steps: [2, 3, 4],
		describe: (goal) => `Goûter la même appellation dans ${goal} millésimes.`,
		count: countVintages
	},
	{
		id: 'blend', title: 'Ménage à trois', steps: [3],
		describe: () => 'Goûter un vin qui assemble trois cépages.',
		count: (wines) => Math.min(3, Math.max(0, ...wines.map(({ grapes }) => grapes.length)))
	},
	{
		id: 'aromas', title: 'Grand bouquet', steps: [5, 10, 15],
		describe: (goal) => `Reconnaître ${goal} arômes différents dans tes fiches.`,
		count: (_, notes) => findKnownAromas(notes).size
	},
	{
		id: 'robes', title: 'Garde-robe', steps: [2, 4, 8],
		describe: (goal) => (goal === 8 ? 'Noter les huit teintes de robe.' : `Noter ${goal} teintes de robe différentes.`),
		count: (_, notes) => countDistinct(notes.map(({ robe }) => robe.hue))
	},
	{
		id: 'finish', title: 'Interminable', steps: [12],
		describe: () => 'Noter un vin qui tient encore après 12 secondes.',
		count: (_, notes) => Math.max(0, ...notes.map(({ finish }) => finishLength(finish)))
	},
	{
		id: 'ratings', title: 'Franc-parler', steps: [2],
		describe: () => 'Donner un 1 et un 5. Tous les vins ne se valent pas.',
		count: (_, notes) => countDistinct(notes.map(({ rating }) => rating).filter((rating) => rating === 1 || rating === 5))
	},
	{
		id: 'island', title: 'Cap sur l’île', steps: [1],
		describe: () => 'Goûter un vin de Corse.',
		count: (wines) => Number(findRegions(wines).has('Corse'))
	},
	{
		id: 'evening', title: 'Première soirée', steps: [1],
		describe: () => 'Vivre une soirée jusqu’à son bilan.',
		count: (_, __, evenings) => evenings.length
	},
	{
		id: 'blind', title: 'Fin nez', steps: [1, 3, 8],
		describe: (goal) => (goal === 1 ? 'Deviner un cépage à l’aveugle, en soirée.' : `Deviner ${goal} cépages à l’aveugle, en soirée.`),
		count: (_, __, evenings) => evenings.reduce((sum, { grapesFound }) => sum + grapesFound, 0)
	}
];

const metals: readonly BadgeMetal[] = ['copper', 'silver', 'gold'];

/** Les badges récompensent la découverte, jamais la quantité. */
export function computeBadges(wines: readonly Wine[], notes: readonly TastingNote[], evenings: readonly PlayedEvening[] = []): Badge[] {
	return rules.map(({ id, title, describe, steps, count: countFor }) => {
		const count = countFor(wines, notes, evenings);
		const level = steps.filter((step) => count >= step).length;
		const goal = steps[level] ?? steps.at(-1)!;
		return {
			id, title, steps, count, goal, level,
			description: describe(goal),
			// Le dernier palier est toujours en or, même quand il est seul.
			metal: level ? metals[metals.length - steps.length + level - 1] : null,
			isComplete: level === steps.length
		};
	});
}

/** La capsule à portée de main : celle dont le prochain palier est le plus avancé. */
export function findNextBadge(badges: readonly Badge[]): Badge | undefined {
	return badges
		.filter(({ isComplete }) => !isComplete)
		.toSorted((a, b) => b.count / b.goal - a.count / a.goal || a.goal - a.count - (b.goal - b.count))[0];
}

export function gainedBadges(before: readonly Badge[], after: readonly Badge[]): Badge[] {
	const levels = new Map(before.map(({ id, level }) => [id, level]));
	return after.filter(({ id, level }) => level > (levels.get(id) ?? 0));
}

/**
 * La dernière capsule obtenue, en rejouant l'histoire : les dégustations dans l'ordre, puis fiches et soirées par date.
 * Un même événement peut en débloquer plusieurs : la plus précieuse passe devant.
 */
export function findLatestBadge(
	wines: readonly Wine[],
	notes: readonly TastingNote[],
	evenings: readonly (PlayedEvening & { date: string })[] = []
): Badge | undefined {
	const noteIds = new Set(notes.map(({ id }) => id));
	const served = wines.filter(({ id }) => !noteIds.has(id));
	const sessions = [...new Set(served.map(({ session = 0 }) => session))].sort();
	const moments = [
		...notes.map((note) => ({ date: note.savedAt, note, evening: undefined })),
		...evenings.map((evening) => ({ date: evening.date, note: undefined, evening }))
	].sort((a, b) => a.date.localeCompare(b.date));
	const known = { wines: [] as Wine[], notes: [] as TastingNote[], evenings: [] as PlayedEvening[] };
	let before = computeBadges([], []);
	let latest: Badge | undefined;
	const advance = () => {
		const after = computeBadges(known.wines, known.notes, known.evenings);
		const rank = ({ metal }: Badge) => (metal ? metals.indexOf(metal) : -1);
		latest = gainedBadges(before, after).toSorted((a, b) => rank(b) - rank(a))[0] ?? latest;
		before = after;
	};
	for (const session of sessions) {
		known.wines.push(...served.filter((wine) => (wine.session ?? 0) === session));
		advance();
	}
	for (const { note, evening } of moments) {
		if (note) {
			known.notes.push(note);
			known.wines.push(...wines.filter(({ id }) => id === note.id));
		} else known.evenings.push(evening);
		advance();
	}
	return latest;
}
