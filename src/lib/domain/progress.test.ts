import { expect, it } from 'vitest';
import { berryRows, completionShade, computeProgress, computeRegionProgress, grapeProgress, grapeShade } from './progress.ts';
import { tastedWines } from './tasted-wines.ts';
import type { Wine } from './wine.ts';

const wine = (region: string, rest: Partial<Wine> = {}): Wine => ({ id: JSON.stringify([region, rest]), title: '', type: 'red', region, grapes: [], ...rest });

it('une région avance avec ses appellations goûtées, pas avec le nombre de bouteilles', () => {
	const twice = [wine('Alsace', { appellation: 'Alsace' }), wine('Alsace', { appellation: 'Alsace', vintage: 2020 })];
	// Trois AOC et le Vin de France.
	expect(computeRegionProgress('Alsace', twice)).toMatchObject({ tasted: 1, total: 4, percent: 25, wineCount: 2 });
});
it('une IGP et un Vin de France valent chacun une AOC', () => {
	const before = computeRegionProgress('Languedoc-Roussillon', []);
	const after = computeRegionProgress('Languedoc-Roussillon', [
		wine('Languedoc-Roussillon', { designation: 'IGP Pays d’Hérault' }),
		wine('Languedoc-Roussillon', { appellation: 'Vin de France' })
	]);
	expect(after).toMatchObject({ tasted: 2, total: before.total });
	expect(after.groups.at(-1)).toMatchObject({ title: 'IGP et Vin de France', tastedCount: 2 });
	expect(after.groups.at(-1)!.appellations).toHaveLength(22);
});
it('une IGP d’une autre région s’ajoute à la région du vin', () => {
	const before = computeRegionProgress('Corse', []);
	expect(computeRegionProgress('Corse', [wine('Corse', { designation: 'IGP Méditerranée' })])).toMatchObject({ tasted: 1, total: before.total + 1 });
});
it('un vin sans mention compte dans la région sans la faire avancer', () => {
	const jura = computeRegionProgress('Jura', [wine('Jura')]);
	expect(jura).toMatchObject({ tasted: 0, percent: 0, wineCount: 1 });
	expect(completionShade(jura)).toBeGreaterThan(0);
	expect(completionShade({ percent: 0, wineCount: 0 })).toBe(0);
});
it('plus une région est complète, plus elle est foncée', () => {
	const shades = [1, 10, 50, 100].map((percent) => completionShade({ percent, wineCount: 1 }));
	expect(shades).toEqual(shades.toSorted((a, b) => a - b));
	expect(shades.at(-1)).toBe(1);
});
it('le total additionne les douze régions', () => {
	const { regions, tasted, total } = computeProgress(tastedWines);
	expect(regions).toHaveLength(12);
	expect(tasted).toBe(12);
	expect(tasted).toBe(regions.reduce((sum, region) => sum + region.tasted, 0));
	expect(total).toBe(regions.reduce((sum, region) => sum + region.total, 0));
});
it('les cépages goûtés viennent d’abord, avec leur nombre de vins', () => {
	const { red, white } = grapeProgress(tastedWines);
	expect(white.tasted[0]).toMatchObject({ name: 'Chardonnay', count: 4 });
	expect(white.others.every(({ count }) => count === 0)).toBe(true);
	expect([...red.tasted, ...red.others].every(({ color }) => color === 'red')).toBe(true);
});
it('un grain fonce avec le nombre de vins, jusqu’à quatre', () => {
	expect([1, 2, 3, 4, 12].map(grapeShade)).toEqual([1, 2, 3, 4, 4]);
});
it('les grains s’emboîtent : chaque rang en a un de plus ou un de moins, la grappe finit en pointe', () => {
	for (const widest of [3, 4])
		for (let count = 1; count <= 48; count++) {
			const lengths = berryRows(Array.from({ length: count }, (_, index) => index), widest).map((row) => row.length);
			expect(lengths.reduce((sum, length) => sum + length, 0)).toBe(count);
			expect(Math.max(...lengths)).toBeLessThanOrEqual(widest);
			expect(lengths.at(-1)).toBeLessThanOrEqual(2);
			for (const [index, length] of lengths.slice(1).entries()) expect(Math.abs(length - lengths[index])).toBe(1);
		}
});
