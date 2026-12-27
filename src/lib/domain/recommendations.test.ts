import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { recommendationShelves, tierOf } from './recommendations.ts';

it('range une bouteille selon son prix', () => {
	expect([5.9, 9.99, 10, 19.9, 20, 39.9].map(tierOf)).toEqual(['rat', 'rat', 'nice', 'nice', 'great', 'great']);
});
it('trois étagères, chacune de la moins chère à la plus chère', () => {
	expect(recommendationShelves.map(({ title, picks }) => [title, picks.map(({ wine }) => wine.id)])).toEqual([
		['Les bouteilles de rat', ['vieille-ferme', 'gouyats', 'cremant-alsace', 'guigal', 'cremant-loire']],
		['Les bouteilles sympa', ['rasteau', 'arbois', 'creisses']],
		['Les très bonnes bouteilles', ['vire', 'pouilly-fuisse', 'bandol', 'eichberg']]
	]);
});
it('dit où on l’a trouvée quand on le sait, et montre toujours une photo', () => {
	const picks = recommendationShelves.flatMap(({ picks }) => picks);
	expect(picks.find(({ wine }) => wine.id === 'guigal')!.foundAt).toBe('Franprix, Monoprix');
	expect(picks.find(({ wine }) => wine.id === 'arbois')!.foundAt).toBe('Julhès Saint-Martin');
	expect(picks.find(({ wine }) => wine.id === 'vieille-ferme')!.foundAt).toBeUndefined();
	for (const { wine } of picks) expect(existsSync(`static${wine.imagePath}`), wine.id).toBe(true);
});
