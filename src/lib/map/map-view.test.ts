import { expect, it } from 'vitest';
import { computeProgress, regionalTitle } from '../domain/progress.ts';
import { regionShapes } from './france.ts';
import { groupPlace } from './group-places.ts';
import { approachRegion, moveView, showCountry, withoutOverlap } from './map-view.ts';

const box = { width: 393, height: 420 };
const at = (view: { x: number; y: number; scale: number }, [x, y]: readonly [number, number]) => [view.x + x * view.scale, view.y + y * view.scale];

it('la France entière tient dans le cadre', () => {
	const view = showCountry(box);
	const [left, top] = at(view, [32, 0]);
	const [right, bottom] = at(view, [544, 524]);
	expect(Math.min(left, top)).toBeGreaterThanOrEqual(0);
	expect(right).toBeLessThanOrEqual(box.width);
	expect(bottom).toBeLessThanOrEqual(box.height);
});

it('chaque région touchée se range dans la moitié gauche', () => {
	for (const { bounds } of regionShapes) {
		const view = approachRegion(box, bounds);
		expect(view.scale).toBeGreaterThan(showCountry(box).scale);
		expect(at(view, [bounds[0], bounds[1]])[0]).toBeGreaterThanOrEqual(0);
		expect(at(view, [bounds[2], bounds[3]])[0]).toBeLessThanOrEqual(box.width * 0.52);
	}
});

it('l’endroit pincé reste sous les doigts', () => {
	const start = moveView(showCountry(box), { x: 200, y: 200, spread: 100 }, { x: 200, y: 200, spread: 200 }, box);
	const next = moveView(start, { x: 200, y: 200, spread: 100 }, { x: 210, y: 190, spread: 150 }, box);
	const pinched = [(200 - start.x) / start.scale, (200 - start.y) / start.scale] as const;
	expect(next.scale).toBeCloseTo(start.scale * 1.5);
	const [x, y] = at(next, pinched);
	expect(x).toBeCloseTo(210);
	expect(y).toBeCloseTo(190);
});

it('on ne perd pas la carte : ni plus petite que la France, ni poussée hors du cadre', () => {
	const country = showCountry(box);
	const small = moveView(country, { x: 200, y: 200, spread: 200 }, { x: 200, y: 200, spread: 20 }, box);
	expect(small.scale).toBe(country.scale);
	expect(small.x).toBeCloseTo(country.x);
	expect(small.y).toBeCloseTo(country.y);
	const close = moveView(country, { x: 200, y: 200, spread: 10 }, { x: 200, y: 200, spread: 4000 }, box);
	expect(close.scale).toBeCloseTo(country.scale * 7);
	const pushed = moveView(close, { x: 0, y: 0, spread: 1 }, { x: 9000, y: 9000, spread: 1 }, box);
	expect(at(pushed, [32, 0])[0]).toBeLessThanOrEqual(0.001);
	expect(at(pushed, [32, 0])[1]).toBeLessThanOrEqual(0.001);
});

it('chaque sous-région a sa place, dans sa région', () => {
	for (const { name, groups } of computeProgress([]).regions) {
		const [left, top, right, bottom] = regionShapes.find((shape) => shape.name === name)!.bounds;
		for (const group of groups.filter(({ title }) => title !== regionalTitle)) {
			const place = groupPlace(group);
			expect(place, `${name}, ${group.title}`).toBeDefined();
			const [x, y] = place!;
			expect(x > left - 20 && x < right + 20 && y > top - 20 && y < bottom + 20, `${name}, ${group.title}`).toBe(true);
		}
	}
});

it('deux étiquettes ne se recouvrent jamais, la première passe', () => {
	const label = (x: number) => ({ left: x, top: 0, right: x + 50, bottom: 30 });
	const labels = [label(0), label(40), label(60)];
	expect(withoutOverlap(labels)).toEqual([labels[0], labels[2]]);
});
