import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { booklets, findBooklet, wineGroups } from './booklets.ts';

it('un carnet par dégustation, le plus récent d’abord, avec sa date et ses convives', () => {
	expect(booklets.map(({ number, date, guestCount, wines }) => [number, date, guestCount, wines.length])).toEqual([
		[3, 'Décembre 2026', 7, 4], [2, 'Avril 2026', 9, 7], [1, 'Janvier 2025', 10, 6]
	]);
	expect(findBooklet('9')).toBeUndefined();
});
it('garde l’ordre de service du carnet et ses coups de cœur', () => {
	const favorites = (number: string) => findBooklet(number)!.wines.filter(({ isFavorite }) => isFavorite).map(({ wine }) => wine.id);
	expect(findBooklet('1')!.wines.map(({ wine }) => wine.id)).toEqual(['villargeau', 'vire', 'breitenberg', 'chezeaux', 'rasteau', 'paleine']);
	expect([favorites('1'), favorites('2'), favorites('3')]).toEqual([['vire', 'rasteau'], ['eichberg', 'creisses', 'gouyats'], ['arbois', 'bandol']]);
});
it('chaque vin raconté a son prix et sa photo', () => {
	for (const { wines } of booklets) for (const { wine } of wines) expect([wine.id, !!wine.priceEuros, !!wine.imagePath]).toEqual([wine.id, true, true]);
});
it('range les vins comme les pages du carnet', () => {
	expect(wineGroups(findBooklet('2')!).map(({ title, wines }) => [title, wines.length])).toEqual([['Les blancs et effervescents', 3], ['Les rouges', 4]]);
	expect(wineGroups(findBooklet('3')!).map(({ title }) => title)).toEqual(['Les blancs', 'Les rouges']);
});
it('classe les meilleures bouteilles comme l’escalier du carnet ; le n° 1 n’en a pas, il cite ses préférées', () => {
	const best = (number: string) => {
		const { best, isRanked } = findBooklet(number)!;
		return [isRanked, best.map(({ id }) => id)];
	};
	expect(best('3')).toEqual([true, ['brunes', 'bandol', 'arbois']]);
	expect(best('2')).toEqual([true, ['creisses', 'gouyats', 'eichberg']]);
	expect(best('1')).toEqual([false, ['vire', 'rasteau']]);
});
it('nomme les participants et montre toutes les photos de la soirée', () => {
	expect(booklets.map(({ participants }) => participants.length)).toEqual([7, 7, 9]);
	expect(findBooklet('2')!.participants).toContain('Anne-Victoire');
	expect(booklets.map(({ gallery }) => gallery.length)).toEqual([7, 2, 7]);
	for (const { gallery } of booklets) for (const { src, alt } of gallery) expect([existsSync(`static${src}`), alt.length > 10], src).toEqual([true, true]);
});
