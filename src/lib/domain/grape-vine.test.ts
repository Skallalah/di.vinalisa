import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { grapes } from './grapes.ts';
import { climbVine, vineGrapes } from './grape-vine.ts';

it('les grappes alternent de chaque côté du cep', () => {
	const { bunches } = climbVine([100, 100, 100, 100]);
	expect(bunches.map(({ side }) => side)).toEqual(['left', 'right', 'left', 'right']);
	expect(bunches[1].top).toBeGreaterThan(bunches[0].top);
	expect(bunches[2].top).toBeGreaterThanOrEqual(bunches[0].top + 100);
});
it('deux grappes du même côté ne se touchent jamais, et le cep les porte toutes', () => {
	const heights = [180, 90, 140, 90, 90, 200, 90];
	const { bunches, height } = climbVine(heights);
	for (const side of ['left', 'right']) {
		const column = bunches.map((bunch, index) => ({ ...bunch, bottom: bunch.top + heights[index] })).filter((bunch) => bunch.side === side);
		column.slice(1).forEach((bunch, index) => expect(bunch.top).toBeGreaterThanOrEqual(column[index].bottom));
	}
	expect(height).toBeGreaterThanOrEqual(Math.max(...bunches.map(({ top }, index) => top + heights[index])));
});
it('chaque planche annoncée existe et appartient à un cépage connu', () => {
	const slugs = new Set(grapes.map(({ slug }) => slug));
	for (const slug of vineGrapes) {
		expect(slugs, slug).toContain(slug);
		expect(existsSync(`static/vines/${slug}.webp`), slug).toBe(true);
	}
});
it('les cépages qui ont leur fiche ont aussi leur planche', () => {
	for (const { slug, profile } of grapes) if (profile) expect(vineGrapes.has(slug), slug).toBe(true);
});
