import { describe, expect, it } from 'vitest';
import { countTasted, findRegion, isDocumented, regionAromas, regionGuides, regionSlug, winesOf } from './region-guide.ts';
import { regionNames } from './regions.ts';
import { tastedWines } from './tasted-wines.ts';
import { createDraft, type TastingNote } from './tasting-note.ts';

describe('les fiches de région', () => {
	it('chaque région a une adresse lisible qui ramène à elle', () => {
		for (const name of regionNames) expect(findRegion(regionSlug(name))).toBe(name);
		expect(regionSlug('Rhône')).toBe('rhone');
		expect(findRegion('nulle-part')).toBeUndefined();
	});
	it('dix régions sont documentées, avec leur source ; Corse et Savoie attendent', () => {
		expect(regionNames.filter((name) => !isDocumented(name))).toEqual(['Corse', 'Savoie']);
		for (const guide of Object.values(regionGuides)) expect(guide.source).toBeTruthy();
	});
	it('les parts publiées ne dépassent jamais le tout', () => {
		for (const { grapeShares = [], appellationShares = [], production = [] } of Object.values(regionGuides))
			for (const shares of [grapeShares, appellationShares, production])
				expect(shares.reduce((sum, { percent }) => sum + percent, 0)).toBeLessThanOrEqual(100);
	});
});

it('retrouve mes bouteilles d’une région, malgré une autre écriture', () => {
	const mine = { id: 'x', title: 'X', type: 'red' as const, grapes: [], region: 'Val de Loire' };
	expect(winesOf('Loire', [...tastedWines, mine]).map(({ id }) => id)).toContain('x');
	expect(countTasted(tastedWines).get('Jura')).toBe(1);
	expect(countTasted(tastedWines).has('Corse')).toBe(false);
});

it('compte les arômes que j’ai notés dans une région, le plus fréquent d’abord', () => {
	const note = (region: string, aromas: string[], customAromas: string[] = []): TastingNote => {
		const draft = createDraft('red', region + aromas.join(), '');
		return { ...draft, aromas, customAromas, rating: 4, savedAt: '', identity: { ...draft.identity, region } };
	};
	const notes = [note('Loire', ['violette']), note('Loire', ['violette', 'epices'], ['Truffe']), note('Jura', ['silex'])];
	expect(regionAromas('Loire', notes)).toEqual([
		{ id: 'violette', label: 'Violette', count: 2 }, { id: 'epices', label: 'Épices', count: 1 }, { label: 'Truffe', count: 1 }
	]);
});
