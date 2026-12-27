import { expect, it } from 'vitest';
import { findIssue, issues, wineGroups } from './gazette.ts';

it('un numéro par carnet, le plus récent d’abord, avec sa date et ses convives', () => {
	expect(issues.map(({ number, date, guestCount, wines }) => [number, date, guestCount, wines.length])).toEqual([
		[3, 'Décembre 2026', 7, 4], [2, 'Avril 2026', 9, 7], [1, 'Janvier 2025', 10, 6]
	]);
	expect(findIssue('9')).toBeUndefined();
});
it('garde l’ordre de service du carnet et ses coups de cœur', () => {
	const favorites = (number: string) => findIssue(number)!.wines.filter(({ isFavorite }) => isFavorite).map(({ wine }) => wine.id);
	expect(findIssue('1')!.wines.map(({ wine }) => wine.id)).toEqual(['villargeau', 'vire', 'breitenberg', 'chezeaux', 'rasteau', 'paleine']);
	expect([favorites('1'), favorites('2'), favorites('3')]).toEqual([['vire', 'rasteau'], ['eichberg', 'creisses', 'gouyats'], ['arbois', 'bandol']]);
});
it('chaque vin raconté a son prix et sa photo', () => {
	for (const { wines } of issues) for (const { wine } of wines) expect([wine.id, !!wine.priceEuros, !!wine.imagePath]).toEqual([wine.id, true, true]);
});
it('range les vins comme les pages du carnet', () => {
	expect(wineGroups(findIssue('2')!).map(({ title, wines }) => [title, wines.length])).toEqual([['Les blancs et effervescents', 3], ['Les rouges', 4]]);
	expect(wineGroups(findIssue('3')!).map(({ title }) => title)).toEqual(['Les blancs', 'Les rouges']);
});
