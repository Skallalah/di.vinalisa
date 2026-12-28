import { expect, it } from 'vitest';
import { berryRadius, packBunch } from './grape-bunch.ts';

const sizes = [66, 60, 52, 50, 44, 40, 40, 38, 38, 38, 38, 38];
const items = sizes.map((radius, item) => ({ item, radius }));

it('la grappe tient dans sa largeur, sans qu’un grain en cache un autre', () => {
	for (const count of [1, 2, 3, 7, 12]) {
		const { berries, height } = packBunch(items.slice(0, count), 349);
		expect(berries).toHaveLength(count);
		for (const [index, a] of berries.entries()) {
			expect(a.x - a.radius).toBeGreaterThanOrEqual(-0.1);
			expect(a.x + a.radius).toBeLessThanOrEqual(349.1);
			expect(a.y + a.radius).toBeLessThanOrEqual(height + 0.1);
			for (const b of berries.slice(index + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.radius + b.radius) * 0.93);
		}
	}
});
it('les plus importants sont en haut, et la grappe se tient d’un seul tenant', () => {
	const { berries } = packBunch(items, 349);
	expect(berries[0].y).toBeLessThan(berries.at(-1)!.y);
	for (const a of berries) expect(berries.some((b) => a !== b && Math.hypot(a.x - b.x, a.y - b.y) <= (a.radius + b.radius) * 1.001)).toBe(true);
});
it('la même liste donne toujours la même grappe ; une liste vide, aucune', () => {
	expect(packBunch(items, 349)).toEqual(packBunch(items, 349));
	expect(packBunch([], 349)).toEqual({ berries: [], height: 0 });
});
it('un grain deux fois plus important a deux fois plus de surface en plus', () => {
	const grow = (part: number) => berryRadius(part, 30, 60) ** 2 - 900;
	expect(grow(1)).toBeCloseTo(2 * grow(0.5));
	expect(berryRadius(3, 30, 60)).toBe(60);
});
