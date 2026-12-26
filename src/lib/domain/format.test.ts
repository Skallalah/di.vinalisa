import { expect, test } from 'vitest';
import { formatGrapes, formatPrice } from './format.ts';

test('un prix s’écrit à la française', () => {
	expect(formatPrice(19.2).replace(/\s/g, ' ')).toBe('19,20 €');
});

test('un assemblage montre les pourcentages connus', () => {
	expect(
		formatGrapes([
			{ name: 'Mourvèdre', isDominant: true },
			{ name: 'Grenache', percentage: 5, isDominant: false }
		]).replace(/\s/g, ' ')
	).toBe('Mourvèdre, Grenache 5 %');
});
