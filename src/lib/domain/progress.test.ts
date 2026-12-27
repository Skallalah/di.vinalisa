import { expect, it } from 'vitest';
import { berryRows, completionShade, computeProgress, findNearestGoal, grapeProgress } from './progress.ts';
import { tastedWines } from './tasted-wines.ts';
import type { Wine } from './wine.ts';

const wine = (region: string, appellation?: string): Wine => ({ id: `${region}/${appellation}`, title: '', type: 'red', region, appellation, grapes: [] });

it('une région avance avec ses AOC goûtées, pas avec le nombre de bouteilles', () => {
	const twice = [wine('Alsace', 'Alsace'), { ...wine('Alsace', 'Alsace'), id: 'autre' }];
	const alsace = computeProgress(twice).regions.find(({ name }) => name === 'Alsace')!;
	expect(alsace).toMatchObject({ tasted: 1, total: 3, percent: 33, wineCount: 2 });
});
it('un vin sans AOC compte dans la région sans la faire avancer', () => {
	const jura = computeProgress([wine('Jura')]).regions.find(({ name }) => name === 'Jura')!;
	expect(jura).toMatchObject({ tasted: 0, percent: 0, wineCount: 1 });
	expect(completionShade(jura)).toBeGreaterThan(0);
	expect(completionShade({ percent: 0, wineCount: 0 })).toBe(0);
});
it('plus une région est complète, plus elle est foncée', () => {
	const shades = [1, 10, 50, 100].map((percent) => completionShade({ percent, wineCount: 1 }));
	expect(shades).toEqual(shades.toSorted((a, b) => a - b));
	expect(shades.at(-1)).toBe(1);
});
it('le total additionne les douze régions, et les sous-régions entamées passent les plus avancées d’abord', () => {
	const { regions, tasted, total, startedGroups } = computeProgress(tastedWines);
	expect(regions).toHaveLength(12);
	expect(tasted).toBe(regions.reduce((sum, region) => sum + region.tasted, 0));
	expect(total).toBe(regions.reduce((sum, region) => sum + region.total, 0));
	expect(startedGroups.every(({ tastedCount }) => tastedCount > 0)).toBe(true);
	expect(startedGroups.slice(0, 2)).toMatchObject([
		{ title: 'Bourgogne, AOC régionale', percent: 100 },
		{ title: 'Alsace', percent: 67 }
	]);
});
it('l’objectif proche est le groupe entamé auquel il manque le moins d’AOC', () => {
	expect(findNearestGoal(computeProgress(tastedWines))).toMatchObject({ title: 'Alsace', missing: ['Crémant d’Alsace'] });
	expect(findNearestGoal(computeProgress([]))).toBeUndefined();
});
it('les cépages goûtés viennent d’abord, avec leur nombre de vins', () => {
	const { red, white } = grapeProgress(tastedWines);
	expect(white.grapes[0]).toMatchObject({ name: 'Chardonnay', count: 4 });
	expect(white.tasted).toBe(white.grapes.filter(({ count }) => count).length);
	expect(red.grapes.every(({ color }) => color === 'red')).toBe(true);
	expect(red.grapes[red.tasted].count).toBe(0);
});
it('une grappe garde toutes ses baies et finit en pointe', () => {
	for (const count of [1, 5, 28, 41]) {
		const rows = berryRows(Array.from({ length: count }, (_, index) => index));
		expect(rows.flat()).toHaveLength(count);
		expect(Math.max(...rows.map((row) => row.length))).toBeLessThanOrEqual(7);
		expect(rows.at(-1)).toHaveLength(1);
	}
});
