import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ratPicks, recommendationShelves, sparklesOf } from './recommendations.ts';

it('compte les étincelles d’après le prix : aucune sous 10 €, c’est le rat', () => {
	expect([5.9, 9.99, 10, 19.9, 20, 100, 100.01].map(sparklesOf)).toEqual([0, 0, 1, 1, 2, 2, 3]);
});
it('quatre gammes, chacune de la moins chère à la plus chère', () => {
	expect(recommendationShelves.map(({ sparkles, budget, picks }) => [sparkles, budget, picks.map(({ wine }) => wine.id)])).toEqual([
		[0, 'Moins de 10\u00a0€', ['vieille-ferme', 'gouyats', 'cremant-alsace', 'guigal', 'cremant-loire']],
		[1, 'De 10 à 20\u00a0€', ['rasteau', 'arbois', 'creisses']],
		[2, 'De 20 à 100\u00a0€', ['vire', 'pouilly-fuisse', 'bandol', 'eichberg']],
		[3, 'Plus de 100\u00a0€', []]
	]);
});
it('ne dit pas qui a soufflé la bouteille : seule la Gazette n° 2 le raconte', () => {
	for (const { picks } of recommendationShelves) for (const pick of picks) expect(Object.keys(pick).sort()).toEqual(['isTasted', 'wine']);
	expect(ratPicks.map(({ signature }) => signature)).toEqual(['Emma', 'Voldemort', 'Beber', 'Vic']);
});
it('montre toujours une photo', () => {
	for (const { picks } of recommendationShelves) for (const { wine } of picks) expect(existsSync(`static${wine.imagePath}`), wine.id).toBe(true);
});
