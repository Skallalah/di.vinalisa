import { describe, expect, it } from 'vitest';
import {
	advance, computeStandings, createEvening, eveningNote, findFavorite, join, meId, reveal, scoreGuess, setGuess, startTasting, submit,
	type Evening, type Guess
} from './evening.ts';
import { guessOptions } from './evening-options.ts';
import { nextSimulatedStep } from './evening-simulation.ts';
import { findWine, tastedWines } from './tasted-wines.ts';
import { noteToWine } from './notebook.ts';

const [chinon, creisses] = [findWine('blanc-bec')!, findWine('creisses')!];
const right: Guess = { region: 'Loire', grape: 'Chenin blanc', vintage: 2022 };
const nothing: Guess = { region: '', grape: '', vintage: null };
const guests = [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Bob' }];
const setUp = (role: 'guest' | 'host' = 'guest') =>
	createEvening({ id: 'e1', role, name: 'Test', code: 'VIGNE', host: 'Hôte', startedAt: '2026-12-26T20:00:00.000Z', wines: [chinon, creisses], expected: guests });
const start = (evening: Evening) => startTasting(guests.reduce<Evening>((state, { id }) => join(state, id), evening));

describe('le barème', () => {
	it('compte région 3, cépage dominant 3, millésime exact 2', () => {
		expect(scoreGuess(chinon, right)).toEqual({ region: 3, grape: 3, vintage: 2, total: 8 });
		expect(scoreGuess(chinon, nothing).total).toBe(0);
	});
	it('donne un point au cépage secondaire et au millésime à un an près', () => {
		expect(scoreGuess(creisses, { region: 'Loire', grape: 'Grenache', vintage: 2023 })).toEqual({ region: 0, grape: 1, vintage: 1, total: 2 });
	});
	it('ne donne rien pour une information inconnue', () => {
		expect(scoreGuess(findWine('gouyats')!, { ...nothing, region: 'Bordelais' }).region).toBe(0);
	});
});

describe('le déroulé', () => {
	it('va de la salle au bilan, vin après vin', () => {
		let evening = start(setUp());
		expect(evening).toMatchObject({ phase: 'tasting', round: 0 });
		evening = submit(evening, meId, { guess: right, rating: 4 });
		evening = reveal(evening);
		expect(evening.phase).toBe('revealed');
		evening = advance(evening);
		expect(evening).toMatchObject({ phase: 'tasting', round: 1 });
		evening = advance(reveal(evening));
		expect(evening.phase).toBe('finished');
	});
	it('ignore ce qui arrive au mauvais moment', () => {
		const lobby = setUp();
		const emptyRoom = setUp('host');
		expect(startTasting(emptyRoom)).toBe(emptyRoom);
		expect(reveal(lobby)).toBe(lobby);
		const revealed = reveal(start(lobby));
		expect(submit(revealed, meId, { guess: right, rating: 4 })).toBe(revealed);
		expect(join(join(lobby, 'a'), 'a').participants).toHaveLength(2);
	});
	it('un pari posé ne se change plus', () => {
		const once = submit(start(setUp()), meId, { guess: right, rating: 4 });
		expect(submit(once, meId, { guess: nothing, rating: 1 })).toBe(once);
	});
	it('garde mes paris en cours jusqu’au vin suivant', () => {
		const betting = setGuess(start(setUp()), { region: 'Loire' });
		expect(setGuess(betting, { vintage: 2022 }).guess).toEqual({ region: 'Loire', grape: '', vintage: 2022 });
		expect(advance(reveal(betting)).guess).toEqual(nothing);
	});
	it('l’hôte ne joue pas', () => {
		const evening = start(setUp('host'));
		expect(evening.participants.map(({ id }) => id)).toEqual(['a', 'b']);
		expect(submit(evening, meId, { guess: right, rating: 5 })).toBe(evening);
	});
});

describe('le classement', () => {
	it('ne compte que les vins révélés, et partage les places à égalité', () => {
		let evening = submit(start(setUp()), meId, { guess: right, rating: 4 });
		expect(computeStandings(evening).every(({ points }) => points === 0)).toBe(true);
		evening = reveal(evening);
		expect(computeStandings(evening)).toMatchObject([
			{ id: meId, points: 8, gained: 8, rank: 1 }, { id: 'a', points: 0, rank: 2 }, { id: 'b', points: 0, rank: 2 }
		]);
	});
	it('trouve la bouteille préférée de la table', () => {
		let evening = submit(submit(start(setUp()), 'a', { guess: nothing, rating: 2 }), 'b', { guess: nothing, rating: 3 });
		evening = submit(advance(reveal(evening)), 'a', { guess: nothing, rating: 5 });
		expect(findFavorite(reveal(evening))).toMatchObject({ wine: { id: 'creisses' }, average: 5 });
		expect(findFavorite(setUp())).toBeUndefined();
	});
});

it('le vin révélé devient une fiche complète', () => {
	const evening = submit(start(setUp()), meId, { guess: right, rating: 4 });
	const note = eveningNote(evening, 0, 'maintenant')!;
	expect(note).toMatchObject({ id: 'e1-1', rating: 4, color: 'white', savedAt: 'maintenant' });
	expect(noteToWine(note)).toMatchObject({ region: 'Loire', appellation: 'Chinon', vintage: 2022, grapes: [{ name: 'Chenin blanc' }] });
	expect(eveningNote(start(setUp()), 0, '')).toBeUndefined();
});

describe('les propositions', () => {
	it('contiennent la bonne réponse, sans doublon et sans changer d’une fois sur l’autre', () => {
		for (const wine of tastedWines) {
			const { regions, grapes, vintages } = guessOptions(wine, 'e1');
			if (wine.region) expect(regions).toContain(wine.region);
			else expect(regions).toEqual([]);
			expect(grapes).toHaveLength(4);
			expect(new Set(grapes).size).toBe(4);
			if (wine.vintage) expect(vintages).toContain(wine.vintage);
			else expect(vintages).toEqual([]);
		}
		expect(guessOptions(chinon, 'e1')).toEqual(guessOptions(chinon, 'e1'));
	});
});

describe('les participants simulés', () => {
	const run = (evening: Evening) => {
		for (let step = nextSimulatedStep(evening); step; step = nextSimulatedStep(evening)) evening = step.apply(evening);
		return evening;
	};
	it('attendent la réponse de la personne, puis l’hôte simulé révèle', () => {
		const waiting = run(setUp());
		expect(waiting.phase).toBe('tasting');
		expect(Object.keys(waiting.answers[0])).toEqual(expect.arrayContaining(['a', 'b']));
		expect(run(submit(waiting, meId, { guess: right, rating: 4 })).phase).toBe('revealed');
	});
	it('laissent l’hôte décider quand c’est la personne qui organise', () => {
		expect(run(setUp('host')).phase).toBe('lobby');
		expect(run(startTasting(run(setUp('host')))).phase).toBe('tasting');
	});
});
