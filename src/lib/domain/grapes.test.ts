import { expect, it } from 'vitest';
import { describeGrapeIn, findGrape, grapes, regionsGrowing } from './grapes.ts';
import { normalizeGrape } from './collection.ts';
import { tastedWines } from './tasted-wines.ts';

it('réunit tous les cépages de l’app, sans doublon ; deux seulement sont documentés', () => {
	expect(new Set(grapes.map(({ slug }) => slug)).size).toBe(grapes.length);
	expect(grapes.filter(({ profile }) => profile).map(({ name }) => name)).toEqual(['Chardonnay', 'Pinot noir']);
	for (const { grapes: blend } of tastedWines)
		for (const { name } of blend) expect(grapes.map((grape) => grape.name)).toContain(normalizeGrape(name));
	expect(grapes.map(({ name }) => name)).not.toContain('Autres');
	expect(findGrape('riesling')).toMatchObject({ name: 'Riesling', color: 'white' });
	expect(findGrape('grenache')).toMatchObject({ color: 'red' });
});
it('dit où pousse un cépage, avec sa part quand elle est publiée', () => {
	expect(regionsGrowing('Riesling')).toEqual([{ region: 'Alsace', percent: 21, among: undefined }]);
	expect(regionsGrowing('Savagnin')).toEqual([{ region: 'Jura', percent: 15, among: undefined }]);
	expect(regionsGrowing('Cabernet Cortis')).toEqual([]);
});
it('décrit un cépage dans une région : sa part, les sols et les arômes de son climat', () => {
	const chardonnay = findGrape('chardonnay')!;
	const champagne = describeGrapeIn(chardonnay, 'Champagne');
	expect(champagne).toMatchObject({ percent: 30, soils: 'Crayeux' });
	expect(champagne.climate?.aromas.map(({ label }) => label)).toContain('Citron');
	expect(describeGrapeIn(chardonnay, 'Languedoc-Roussillon')).toMatchObject({ percent: 27, among: 'En blanc', soils: 'Calcaire' });
	expect(describeGrapeIn(chardonnay, 'Jura').climate).toBeUndefined();
	expect(describeGrapeIn(findGrape('riesling')!, 'Alsace')).toMatchObject({ percent: 21, soils: expect.stringContaining('granite') });
});
it('ne reprend pas pour un cépage les sols cités à propos d’un autre', () => {
	expect(describeGrapeIn(findGrape('chenin-blanc')!, 'Loire').soils).toBeUndefined();
	expect(describeGrapeIn(findGrape('pinot-noir')!, 'Loire').soils).toBe('Silex');
});
