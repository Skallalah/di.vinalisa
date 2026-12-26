import { normalizeGrape, normalizeRegion } from './collection.ts';
import { guessOptions } from './evening-options.ts';
import { seededRandom, shuffle } from './seeded-random.ts';
import type { Wine } from './wine.ts';

export interface QuizQuestion {
	kind: 'region' | 'grape';
	wine: Wine;
	options: readonly string[];
	answer: string;
}
const length = 5;

/** Des questions tirées de mes propres bouteilles : la réponse est toujours vérifiable. */
export function createQuiz(wines: readonly Wine[], seed: string): QuizQuestion[] {
	const random = seededRandom(seed);
	return shuffle(wines, random)
		.flatMap((wine): QuizQuestion[] => {
			const dominant = wine.grapes.find(({ isDominant }) => isDominant);
			// Un seul cépage possible : les autres du vin seraient des réponses à moitié justes.
			const { regions, grapes } = guessOptions({ ...wine, grapes: dominant ? [dominant] : [] }, seed);
			const secondary = new Set(wine.grapes.filter((grape) => grape !== dominant).map(({ name }) => normalizeGrape(name)));
			const shown = `${wine.title} ${wine.estate ?? ''}`.toLowerCase();
			const isGivenAway = (answer: string) => shown.includes(answer.toLowerCase());
			const candidates: QuizQuestion[] = [];
			if (wine.region && !isGivenAway(normalizeRegion(wine.region)))
				candidates.push({ kind: 'region', wine, options: regions, answer: normalizeRegion(wine.region) });
			if (dominant && !isGivenAway(normalizeGrape(dominant.name)) && !grapes.some((name) => secondary.has(name)))
				candidates.push({ kind: 'grape', wine, options: grapes, answer: normalizeGrape(dominant.name) });
			return candidates.length ? [candidates[Math.floor(random() * candidates.length)]] : [];
		})
		.slice(0, length);
}
