import { expect, it } from 'vitest';
import { findGrape, grapes, regionsGrowing } from './grapes.ts';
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
	expect(regionsGrowing('Riesling')).toEqual([{ region: 'Alsace', percent: 21 }]);
	expect(regionsGrowing('Savagnin')).toEqual([{ region: 'Jura', percent: 15 }]);
	expect(regionsGrowing('Cabernet Cortis')).toEqual([]);
});
