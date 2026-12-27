import { expect, it } from 'vitest';
import { appellationPoints } from '../map/appellations.ts';
import { regionShapes } from '../map/france.ts';
import { appellationKey } from './collection.ts';
import { regionGuides } from './region-guide.ts';
import { frameCountry, frameRegion, placeBottles, standBottles } from './region-map.ts';
import { regionNames } from './regions.ts';
import { tastedWines } from './tasted-wines.ts';

const box = { width: 393, height: 340 };

it('chaque AOC des fiches a sa place, dans sa région ou tout contre', () => {
	for (const name of regionNames) {
		const [left, top, right, bottom] = regionShapes.find((shape) => shape.name === name)!.bounds;
		for (const appellation of regionGuides[name].appellations.flatMap(({ names }) => names)) {
			const point = appellationPoints[appellationKey(appellation)];
			expect(point, appellation).toBeDefined();
			expect(point[0] > left - 14 && point[0] < right + 14 && point[1] > top - 14 && point[1] < bottom + 14, appellation).toBe(true);
		}
	}
});
it('le cadrage garde toute la région dans l’écran, avec la place d’une bouteille au-dessus', () => {
	for (const name of regionNames) {
		const [left, top, right, bottom] = regionShapes.find((shape) => shape.name === name)!.bounds;
		const { scale, x, y } = frameRegion(name, box);
		expect(left * scale + x).toBeGreaterThanOrEqual(0);
		expect(right * scale + x).toBeLessThanOrEqual(box.width);
		expect(top * scale + y).toBeGreaterThanOrEqual(80);
		expect(bottom * scale + y).toBeLessThanOrEqual(box.height);
	}
});
it('une bouteille se tient sur son AOC ; sans AOC, au milieu de la région et sans repère', () => {
	const frame = frameRegion('Loire', box);
	const { scale, x } = frame;
	const places = placeBottles(tastedWines.filter(({ region }) => region === 'Loire'), frame, box.width);
	const cheverny = places.find(({ wine }) => wine.id === 'cheverny')!;
	expect(cheverny.anchor!.x).toBeCloseTo(appellationPoints.cheverny[0] * scale + x);
	expect(places.find(({ wine }) => wine.id === 'paleine')!.anchor).toBeUndefined();
});
it('sur la France entière, un vin sans région connue n’est pas placé', () => {
	const ids = placeBottles(tastedWines, frameCountry(box), box.width).map(({ wine }) => wine.id);
	expect(ids).toHaveLength(tastedWines.length - 1);
	expect(ids).not.toContain('gouyats');
});
it('des bouteilles voisines s’écartent sans sortir de l’écran', () => {
	const size = { width: 44, height: 96 };
	const spots = [{ x: 100, y: 200 }, { x: 102, y: 204 }, { x: 101, y: 198 }, { x: 390, y: 200 }];
	const stood = standBottles(spots, size, box.width);
	stood.forEach((a, i) => {
		expect(a.x).toBeGreaterThanOrEqual(size.width / 2);
		expect(a.x).toBeLessThanOrEqual(box.width - size.width / 2);
		for (const b of stood.slice(i + 1))
			expect(Math.abs(a.x - b.x) >= size.width - 0.5 || Math.abs(a.y - b.y) >= size.height).toBe(true);
	});
});
