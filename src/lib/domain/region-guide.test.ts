import { describe, expect, it } from 'vitest';
import { appellationGroups, countTasted, findRegion, regionAromas, regionGuides, regionSlug, winesOf } from './region-guide.ts';
import { regionNames } from './regions.ts';
import { tastedWines } from './tasted-wines.ts';
import { createDraft, type TastingNote } from './tasting-note.ts';

describe('les fiches de région', () => {
	it('chaque région a une adresse lisible qui ramène à elle', () => {
		for (const name of regionNames) expect(findRegion(regionSlug(name))).toBe(name);
		expect(regionSlug('Rhône')).toBe('rhone');
		expect(findRegion('nulle-part')).toBeUndefined();
	});
	it('les douze régions s’ouvrent ; seule la Savoie attend encore ses millésimes et sa production', () => {
		const missing = (key: 'vintages' | 'production') => regionNames.filter((name) => !regionGuides[name][key]);
		expect(missing('vintages')).toEqual(['Savoie']);
		expect(missing('production')).toEqual(['Savoie']);
		expect(regionGuides.Savoie.source).toBeUndefined();
	});
	it('reprend les chiffres de la Gazette', () => {
		expect(regionGuides.Loire.appellationCount).toBe(69);
		expect(regionGuides.Corse.vintages).toEqual([1989, 2006, 2009]);
		expect(regionGuides.Provence.production).toContainEqual({ style: 'rose', percent: 89 });
	});
	it('les parts publiées ne dépassent jamais le tout', () => {
		for (const { grapeShares = [], appellationShares = [], production = [] } of Object.values(regionGuides))
			for (const shares of [...grapeShares.map(({ shares }) => shares), appellationShares, production])
				expect(shares.reduce((sum, { percent }) => sum + percent, 0)).toBeLessThanOrEqual(100);
	});
});

describe('les appellations d’une région', () => {
	const groupsOf = (region: 'Loire' | 'Bourgogne' | 'Savoie') => appellationGroups(region, tastedWines);
	it('rattache mes bouteilles à leur AOC et donne la part goûtée de chaque sous-région', () => {
		const touraine = groupsOf('Loire').find(({ area }) => area === 'Touraine')!;
		expect(touraine.appellations.find(({ name }) => name === 'Chinon')!.wines.map(({ id }) => id)).toEqual(['blanc-bec']);
		expect([touraine.tastedCount, touraine.appellations.length, touraine.percent]).toEqual([2, 10, 20]);
	});
	it('ne compte une AOC qu’une fois, même écrite autrement ou goûtée deux fois', () => {
		for (const region of regionNames) {
			const names = appellationGroups(region, tastedWines).flatMap(({ appellations }) => appellations.map(({ name }) => name));
			const keys = names.map((name) => regionSlug(name));
			expect(new Set(keys).size, region).toBe(keys.length);
		}
		const bourgogne = groupsOf('Bourgogne').flatMap(({ appellations }) => appellations).find(({ name }) => name === 'Bourgogne')!;
		expect(bourgogne.wines.map(({ id }) => id)).toEqual(['chezeaux', 'regnaudot']);
	});
	it('montre aussi une AOC que l’app ne connaissait pas', () => {
		const mine = { id: 'x', title: 'X', type: 'white' as const, grapes: [], region: 'Savoie', appellation: 'Clos secret' };
		const groups = appellationGroups('Savoie', [mine]);
		expect(groups.at(-1)!.appellations.at(-1)).toMatchObject({ name: 'Clos secret', wines: [{ id: 'x' }] });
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
	const notes = [note('Loire', ['violette']), note('Loire', ['violette', 'epices'], ['Goudron']), note('Jura', ['silex'])];
	expect(regionAromas('Loire', notes)).toEqual([
		{ id: 'violette', label: 'Violette', count: 2 }, { id: 'epices', label: 'Épices', count: 1 }, { label: 'Goudron', count: 1 }
	]);
});
