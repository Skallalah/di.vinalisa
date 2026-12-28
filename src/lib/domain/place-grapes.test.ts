import { expect, it } from 'vitest';
import { loadAtlas } from '../map/atlas.ts';
import { appellationFacts, areaFacts, findPlace, regionFacts } from './atlas.ts';
import { placeGrapes } from './place-grapes.ts';
import { regionGuides, winesOf } from './region-guide.ts';
import { regionNames } from './regions.ts';
import { tastedWines } from './tasted-wines.ts';

it('une région range ses cépages par couleur, le plus planté d’abord', async () => {
	const atlas = await loadAtlas('Loire');
	const { red, white } = placeGrapes('Loire', { kind: 'region' }, regionFacts(atlas, regionGuides.Loire), winesOf('Loire', tastedWines));
	expect(red.list.slice(0, 2).map(({ name, percent }) => [name, percent])).toEqual([['Cabernet franc', 46], ['Gamay', 25]]);
	expect(red.isShareOfColor).toBe(true);
	expect(white.list.find(({ name }) => name === 'Sauvignon blanc')!.count).toBeGreaterThan(0);
	expect(white.list.find(({ name }) => name === 'Folle blanche')!.count).toBe(0);
	expect([...red.list, ...white.list].map(({ name }) => name)).not.toContain('Autres');
});
it('chaque région a au moins un cépage de chaque couleur', async () => {
	for (const name of regionNames) {
		const atlas = await loadAtlas(name);
		const { red, white } = placeGrapes(name, { kind: 'region' }, regionFacts(atlas, regionGuides[name]), []);
		expect([red.list.length > 0, white.list.length > 0], name).toEqual([true, true]);
	}
});
it('une sous-région et une AOC ne montrent que les leurs, sans part inventée', async () => {
	const atlas = await loadAtlas('Loire');
	const place = findPlace(atlas, 'touraine/vouvray')!;
	if (place.kind !== 'appellation') throw new Error('Vouvray est une AOC');
	const { red, white } = placeGrapes('Loire', place, appellationFacts(place.appellation), []);
	expect(red.list).toEqual([]);
	expect(white.list[0]).toMatchObject({ name: 'Chenin blanc', percent: undefined });
	const area = atlas.areas.find(({ slug }) => slug === 'touraine')!;
	expect(placeGrapes('Loire', { kind: 'area', area }, areaFacts(atlas, area), []).red.list.length).toBeGreaterThan(0);
});
