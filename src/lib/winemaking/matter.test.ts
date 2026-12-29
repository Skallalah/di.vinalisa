import { expect, test } from 'vitest';
import { grain, mix, stepGrains, Surface } from './matter.ts';

const box = { confine: (item: { x: number; y: number; r: number }) => { item.x = Math.min(100 - item.r, Math.max(item.r, item.x)); item.y = Math.min(100 - item.r, item.y); } };

test('les grains tombent au fond et ne se traversent pas', () => {
	const grains = Array.from({ length: 24 }, (_, index) => grain(20 + (index % 5) * 14, index * -9, 7));
	for (let tick = 0; tick < 600; tick++) stepGrains(grains, { ...box, pull: () => 700, glide: 0.985 });
	for (const [index, a] of grains.entries()) {
		expect(a.y).toBeLessThanOrEqual(93.01);
		for (const b of grains.slice(index + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(14 * 0.8);
	}
});

test('les peaux remontent quand elles flottent', () => {
	const skins = Array.from({ length: 10 }, (_, index) => grain(10 + index * 8, 80, 6, 1));
	const top = 30;
	for (let tick = 0; tick < 900; tick++) stepGrains(skins, { pull: () => -200, glide: 0.9, confine: (item) => { box.confine(item); item.y = Math.max(top + item.r, item.y); } });
	expect(Math.max(...skins.map(({ y }) => y))).toBeLessThan(55);
});

test('une surface touchée ondule, puis se calme', () => {
	const surface = new Surface();
	surface.splash(0.5, 3);
	for (let tick = 0; tick < 6; tick++) surface.step();
	expect(Math.max(...surface.heights.map(Math.abs))).toBeGreaterThan(1);
	for (let tick = 0; tick < 1200; tick++) surface.step();
	expect(Math.max(...surface.heights.map(Math.abs))).toBeLessThan(0.1);
});

test('deux couleurs se mélangent', () => {
	expect(mix('#000000', '#ff8000', 0.5)).toBe('#804000');
	expect(mix('#102030', '#ffffff', 0)).toBe('#102030');
});
