import { expect, test } from 'vitest';
import { formatGrapes, formatPrice, typeset } from './format.ts';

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

test('la ponctuation française ne se retrouve jamais seule à la ligne', () => {
	expect(typeset('Le cœur : « oui » ? 42 % des 15 500 vins ; fin !')).toBe(
		'Le cœur\u00a0: «\u00a0oui\u00a0»\u00a0? 42\u00a0% des 15\u00a0500 vins\u00a0; fin\u00a0!'
	);
});
