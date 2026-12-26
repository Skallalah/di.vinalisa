import { describe, expect, it } from 'vitest';
import { finishFromLength, finishLength, finishSeconds, intensityAt, nearestSecond } from './finish.ts';

describe('la longueur en bouche', () => {
	it('dure jusqu’au moment où le vin ne se sent presque plus', () => {
		expect(finishLength([9, 6, 2, 0, 0, 0, 0])).toBe(4);
		expect(finishLength([9, 8, 7, 6, 5, 4, 3])).toBe(12);
		expect(finishLength([0, 0, 0, 0, 0, 0, 0])).toBe(0);
	});
	it('compte un retour d’arômes tardif', () => {
		expect(finishLength([8, 1, 1, 1, 6, 0, 0])).toBeGreaterThan(8);
	});
	it('traduit l’ancienne note de 1 à 5 en courbe de plus en plus longue', () => {
		const lengths = ([1, 2, 3, 4, 5] as const).map((length) => finishLength(finishFromLength(length)));
		expect(lengths).toEqual(lengths.toSorted((a, b) => a - b));
		expect(new Set(lengths).size).toBe(5);
		expect(finishFromLength(3)).toHaveLength(finishSeconds.length);
	});
	it('trouve le cercle et l’intensité sous le doigt', () => {
		expect([-20, 0, 24, 26, 300, 900].map((x) => nearestSecond(x, 300))).toEqual([0, 0, 0, 1, 6, 6]);
		expect([-5, 0, 100, 151, 200, 260].map((y) => intensityAt(y, 200))).toEqual([10, 10, 5, 2, 0, 0]);
	});
});
