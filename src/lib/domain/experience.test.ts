import { expect, it } from 'vitest';
import { bottleFormats, capacityOf, computeExperience, findFormat } from './experience.ts';
import { tastedWines } from './tasted-wines.ts';
import { createDraft } from './tasting-note.ts';

const evening = { grapesFound: 0 };
const note = { ...createDraft('red', 'a', ''), rating: 3 as const, savedAt: '' };

it('les capsules, les dégustations et les fiches font monter l’expérience', () => {
	const start = computeExperience([], [], []);
	expect(computeExperience([], [note], [])).toBe(start + 5);
	// Une soirée de plus, et la capsule d'or « Première soirée ».
	expect(computeExperience([], [], [evening])).toBe(start + 10 + 30);
	expect(computeExperience(tastedWines, [], [])).toBeGreaterThan(start);
});
it('reboire les mêmes vins ne fait pas monter', () => {
	expect(computeExperience([...tastedWines, ...tastedWines], [], [])).toBe(computeExperience(tastedWines, [], []));
});
it('le format grandit avec l’expérience', () => {
	expect(findFormat(0)).toMatchObject({ current: { name: 'Demie' }, progress: 0 });
	expect(findFormat(computeExperience(tastedWines, [], []))).toMatchObject({ current: { name: 'Magnum' } });
	expect(findFormat(9999)).toMatchObject({ current: { name: 'Nabuchodonosor' }, progress: 1 });
	expect(bottleFormats.map(({ from }) => from)).toEqual(bottleFormats.map(({ from }) => from).toSorted((a, b) => a - b));
});
it('chaque format dit sa contenance', () => {
	expect(bottleFormats.map(capacityOf)).toEqual(['37,5 cl', '75 cl', '1,5 l', '3 l', '6 l', '9 l', '12 l', '15 l'].map((text) => text.replace(' ', '\u00a0')));
});
