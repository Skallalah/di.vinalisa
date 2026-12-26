import { normalizeGrape, normalizeRegion } from './collection.ts';
import type { Scale } from './robe.ts';
import { createDraft, emptyIdentity, type TastingNote, type TastingNoteDraft } from './tasting-note.ts';
import type { Wine, WineColor } from './wine.ts';

/** La personne qui tient ce téléphone. */
export const meId = 'me';

export interface Participant {
	id: string;
	name: string;
}
export interface Guess {
	region: string;
	grape: string;
	vintage: number | null;
}
export interface Answer {
	guess: Guess;
	rating: Scale;
}
export type EveningRole = 'guest' | 'host';
export type EveningPhase = 'lobby' | 'tasting' | 'revealed' | 'finished';

/**
 * Une soirée est une suite d'états. Chaque fonction ci-dessous en rend un nouveau, ou le même
 * si l'événement n'a pas lieu d'être : c'est ici que se branchera un vrai temps réel.
 */
export interface Evening {
	id: string;
	role: EveningRole;
	name: string;
	code: string;
	host: string;
	startedAt: string;
	wines: readonly Wine[];
	/** Les invités attendus ; ils rejoignent la salle un par un. */
	expected: readonly Participant[];
	participants: readonly Participant[];
	phase: EveningPhase;
	/** Rang du vin en cours, à partir de zéro. */
	round: number;
	answers: readonly Readonly<Record<string, Answer>>[];
	/** Mes paris sur le vin en cours, pas encore posés. */
	guess: Guess;
	/** Mes fiches en cours, une par vin. */
	drafts: readonly TastingNoteDraft[];
}

const emptyGuess: Guess = { region: '', grape: '', vintage: null };

export type EveningPlan = Pick<Evening, 'id' | 'role' | 'name' | 'code' | 'host' | 'startedAt' | 'wines' | 'expected'>;

/** On juge des bulles comme un blanc : même palette, mêmes sensations. */
export const colorOf = (wine: Wine): WineColor => (wine.type === 'red' ? 'red' : 'white');

export function createEvening(plan: EveningPlan): Evening {
	return {
		...plan,
		participants: plan.role === 'guest' ? [{ id: meId, name: 'Toi' }] : [],
		phase: 'lobby',
		round: 0,
		answers: plan.wines.map(() => ({})),
		guess: emptyGuess,
		drafts: plan.wines.map((wine, index) => createDraft(colorOf(wine), `${plan.id}-${index + 1}`, plan.startedAt))
	};
}

export function join(evening: Evening, id: string): Evening {
	const guest = evening.expected.find((candidate) => candidate.id === id);
	const isHere = evening.participants.some((participant) => participant.id === id);
	return guest && !isHere ? { ...evening, participants: [...evening.participants, guest] } : evening;
}

export function startTasting(evening: Evening): Evening {
	return evening.phase === 'lobby' && evening.participants.length && evening.wines.length
		? { ...evening, phase: 'tasting' }
		: evening;
}

export function submit(evening: Evening, participantId: string, answer: Answer): Evening {
	const isPlaying = evening.participants.some(({ id }) => id === participantId);
	if (evening.phase !== 'tasting' || !isPlaying || evening.answers[evening.round][participantId]) return evening;
	const answers = evening.answers.with(evening.round, { ...evening.answers[evening.round], [participantId]: answer });
	return { ...evening, answers };
}

export const reveal = (evening: Evening): Evening =>
	evening.phase === 'tasting' ? { ...evening, phase: 'revealed' } : evening;

/** Passe au vin suivant, ou au bilan après le dernier. */
export function advance(evening: Evening): Evening {
	if (evening.phase !== 'revealed') return evening;
	return evening.round + 1 < evening.wines.length
		? { ...evening, phase: 'tasting', round: evening.round + 1, guess: emptyGuess }
		: { ...evening, phase: 'finished' };
}

export function updateDraft(evening: Evening, change: (draft: TastingNoteDraft) => TastingNoteDraft): Evening {
	return { ...evening, drafts: evening.drafts.with(evening.round, change(evening.drafts[evening.round])) };
}

export const setGuess = (evening: Evening, patch: Partial<Guess>): Evening => ({
	...evening,
	guess: { ...evening.guess, ...patch }
});

export function scoreGuess(wine: Wine, guess: Guess) {
	const region = wine.region && normalizeRegion(wine.region) === guess.region ? 3 : 0;
	const found = wine.grapes.find(({ name }) => normalizeGrape(name) === guess.grape);
	const grape = found ? (found.isDominant ? 3 : 1) : 0;
	const gap = wine.vintage && guess.vintage ? Math.abs(wine.vintage - guess.vintage) : Infinity;
	const vintage = gap === 0 ? 2 : gap === 1 ? 1 : 0;
	return { region, grape, vintage, total: region + grape + vintage };
}

export interface Standing extends Participant {
	points: number;
	/** Points du dernier vin révélé. */
	gained: number;
	rank: number;
}

const countRevealed = ({ phase, round }: Evening) => (phase === 'finished' || phase === 'revealed' ? round + 1 : round);

export function computeStandings(evening: Evening): Standing[] {
	const revealed = countRevealed(evening);
	const pointsFor = (id: string, round: number) => {
		const answer = evening.answers[round]?.[id];
		return answer ? scoreGuess(evening.wines[round], answer.guess).total : 0;
	};
	const totals = evening.participants
		.map((participant) => {
			const rounds = Array.from({ length: revealed }, (_, round) => pointsFor(participant.id, round));
			return { ...participant, points: rounds.reduce((sum, points) => sum + points, 0), gained: rounds.at(-1) ?? 0 };
		})
		.sort((a, b) => b.points - a.points);
	return totals.map((total) => ({ ...total, rank: 1 + totals.filter(({ points }) => points > total.points).length }));
}

export function findFavorite(evening: Evening) {
	return evening.wines
		.slice(0, countRevealed(evening))
		.flatMap((wine, round) => {
			const ratings = Object.values(evening.answers[round]).map(({ rating }) => rating);
			if (!ratings.length) return [];
			return { wine, average: ratings.reduce((sum: number, rating) => sum + rating, 0) / ratings.length };
		})
		.sort((a, b) => b.average - a.average)[0];
}

/** Ma fiche d'un vin révélé : mes impressions, et l'identité enfin connue. */
export function eveningNote(evening: Evening, round: number, savedAt: string): TastingNote | undefined {
	const answer = evening.answers[round][meId];
	if (!answer) return undefined;
	const wine = evening.wines[round];
	return {
		...evening.drafts[round],
		identity: {
			...emptyIdentity,
			region: wine.region ?? '',
			appellation: wine.appellation ?? '',
			estate: wine.estate ?? (wine.appellation ? '' : wine.title),
			grape: wine.grapes.map(({ name }) => name).join(', '),
			vintage: String(wine.vintage ?? ''),
			price: wine.priceEuros ? String(wine.priceEuros) : '',
			photo: wine.imagePath ?? '',
			comment: ''
		},
		rating: answer.rating,
		savedAt
	};
}

/** Ce qu'il reste d'une soirée une fois finie. */
export interface EveningResult {
	id: string;
	name: string;
	date: string;
	role: EveningRole;
	points: number;
	rank: number;
	/** Nombre de cépages dominants trouvés à l'aveugle. */
	grapesFound: number;
}

export function summarizeEvening(evening: Evening): EveningResult {
	const mine = computeStandings(evening).find(({ id }) => id === meId);
	const grapesFound = evening.wines.filter((wine, round) => {
		const answer = evening.answers[round][meId];
		return answer && scoreGuess(wine, answer.guess).grape === 3;
	}).length;
	const { id, name, role, startedAt: date } = evening;
	return { id, name, date, role, points: mine?.points ?? 0, rank: mine?.rank ?? 0, grapesFound };
}
