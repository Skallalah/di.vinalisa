import { expect, it } from 'vitest';
import { countGrapes, findTaste } from './taste-profile.ts';
import { tastedWines } from './tasted-wines.ts';
import { createDraft, type TastingNote } from './tasting-note.ts';

const note = (color: 'red' | 'white', rating: 1 | 4 | 5, body: 1 | 3 | 5): TastingNote => {
	const draft = createDraft(color, String(Math.random()), '');
	return { ...draft, rating, savedAt: '', palate: { ...draft.palate, body } };
};
it('le goût vient des vins notés 4 ou plus, de la couleur la plus aimée', () => {
	const taste = findTaste([note('red', 5, 5), note('red', 4, 3), note('red', 1, 1), note('white', 5, 1)]);
	expect(taste).toMatchObject({ color: 'red', count: 2, palate: { body: 4 } });
});
it('il faut au moins deux vins aimés', () => expect(findTaste([note('red', 5, 5), note('red', 1, 1)])).toBeUndefined());
it('classe les cépages du plus au moins goûté', () => {
	const grapes = countGrapes(tastedWines);
	expect(grapes[0]).toEqual({ name: 'Chardonnay', count: 4 });
	expect(grapes.map(({ count }) => count)).toEqual(grapes.map(({ count }) => count).toSorted((a, b) => b - a));
});
