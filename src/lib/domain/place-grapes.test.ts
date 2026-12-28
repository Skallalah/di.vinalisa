import { expect, it } from 'vitest';
import { loadAtlas } from '../map/atlas.ts';
import { appellationFacts, areaFacts, findPlace, regionFacts } from './atlas.ts';
import { placeGrapes } from './place-grapes.ts';
import { regionGuides, winesOf } from './region-guide.ts';
import { tastedWines } from './tasted-wines.ts';

it('une région range ses cépages par couleur, le plus planté d’abord', async () => {
	const atlas = await loadAtlas('Loire');
	const { red, white } = placeGrapes('Loire', { kind: 'region' }, regionFacts(atlas, regionGuides.Loire), winesOf('Loire', tastedWines));
	expect(red.slice(0, 2).map(({ name, percent }) => [name, percent])).toEqual([['Cabernet franc', 46], ['Gamay', 25]]);
	expect(white.find(({ name }) => name === 'Sauvignon blanc')!.count).toBeGreaterThan(0);
	expect(white.find(({ name }) => name === 'Folle blanche')!.count).toBe(0);
	expect([...red, ...white].map(({ name }) => name)).not.toContain('Autres');
});
it('sans donnée fournie ni vin goûté, une région n’annonce aucun cépage', async () => {
	const atlas = await loadAtlas('Savoie');
	expect(placeGrapes('Savoie', { kind: 'region' }, regionFacts(atlas, regionGuides.Savoie), [])).toEqual({ red: [], white: [] });
});
it('une sous-région et une AOC ne montrent que les leurs, sans part inventée', async () => {
	const atlas = await loadAtlas('Loire');
	const place = findPlace(atlas, 'touraine/vouvray')!;
	if (place.kind !== 'appellation') throw new Error('Vouvray est une AOC');
	const { red, white } = placeGrapes('Loire', place, appellationFacts(place.appellation), []);
	expect(red).toEqual([]);
	expect(white[0]).toMatchObject({ name: 'Chenin blanc', percent: undefined });
	const area = atlas.areas.find(({ slug }) => slug === 'touraine')!;
	expect(placeGrapes('Loire', { kind: 'area', area }, areaFacts(atlas, area, regionGuides.Loire), []).red.length).toBeGreaterThan(0);
});
