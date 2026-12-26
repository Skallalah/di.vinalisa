import { normalizeGrape, normalizeRegion } from './collection.ts';
import { join, meId, reveal, startTasting, submit, type Answer, type Evening } from './evening.ts';
import { guessOptions } from './evening-options.ts';
import type { Scale } from './robe.ts';
import { seededRandom } from './seeded-random.ts';

export interface SimulatedStep {
	delayMs: number;
	apply: (evening: Evening) => Evening;
}

/** Ce que parie une personne simulée : juste environ une fois sur deux, toujours pareil pour une même soirée. */
function imagineAnswer(evening: Evening, participantId: string): Answer {
	const wine = evening.wines[evening.round];
	const random = seededRandom(`${evening.id}/${evening.round}/${participantId}`);
	const talent = 0.35 + seededRandom(participantId)() * 0.35;
	const { regions, grapes, vintages } = guessOptions(wine, evening.id);
	const pick = <T>(options: readonly T[]) => options[Math.floor(random() * options.length)];
	const dominant = wine.grapes.find(({ isDominant }) => isDominant);
	return {
		guess: {
			region: wine.region && random() < talent ? normalizeRegion(wine.region) : (pick(regions) ?? ''),
			grape: dominant && random() < talent ? normalizeGrape(dominant.name) : (pick(grapes) ?? ''),
			vintage: wine.vintage && random() < talent ? wine.vintage + (random() < 0.5 ? 0 : -1) : (pick(vintages.slice(-6)) ?? null)
		},
		rating: Math.min(5, 2 + Math.floor(random() * 4)) as Scale
	};
}

/** Le prochain geste des personnes simulées, ou rien si l'on attend celle qui tient le téléphone. */
export function nextSimulatedStep(evening: Evening): SimulatedStep | undefined {
	const { phase, role, participants, expected, answers, round } = evening;
	const random = seededRandom(`${evening.id}/${phase}/${round}/${participants.length}/${Object.keys(answers[round] ?? {}).length}`);
	if (phase === 'lobby') {
		const next = expected.find(({ id }) => !participants.some((participant) => participant.id === id));
		if (next) return { delayMs: 700 + random() * 900, apply: (state) => join(state, next.id) };
		return role === 'guest' ? { delayMs: 2200, apply: startTasting } : undefined;
	}
	if (phase !== 'tasting') return undefined;
	const thinking = participants.filter(({ id }) => id !== meId && !answers[round][id]);
	if (thinking.length) {
		const { id } = thinking[Math.floor(random() * thinking.length)];
		// Une fois mes paris posés, la table se dépêche.
		const pace = answers[round][meId] ? 0.35 : 1;
		return { delayMs: (1800 + random() * 3200) * pace, apply: (state) => submit(state, id, imagineAnswer(state, id)) };
	}
	return role === 'guest' && answers[round][meId] ? { delayMs: 1600, apply: reveal } : undefined;
}
