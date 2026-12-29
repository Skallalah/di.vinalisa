import { expect, test } from 'vitest';
import { winemaking } from '../domain/library.ts';
import { placesOf } from './cellar.ts';

const placesFor = (style: 'red' | 'white' | 'rose') => placesOf(winemaking[style].steps.map(({ scene }) => scene));

test('la cuve reste en place quand deux étapes s’y suivent', () => {
	// Foulage et cuvaison pour le rouge ; débourbage et fermentation pour le blanc.
	expect(placesFor('red')).toEqual([0, 1, 1, 2, 3, 4, 5]);
	expect(placesFor('white')).toEqual([0, 1, 2, 2, 3, 4, 5]);
	expect(placesFor('rose')).toEqual([0, 1, 2, 3, 4, 5, 6]);
});
