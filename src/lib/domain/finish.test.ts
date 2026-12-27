import { describe, expect, it } from 'vitest';
import { finishFromLength, finishLength, finishSeconds, intensityAt, nearestSecond, readFinish } from './finish.ts';

describe('la longueur en bouche', () => {
	it('dure jusqu’au moment où le vin ne se sent presque plus', () => {
		expect(finishLength([9, 6, 2, 0, 0, 0])).toBe(4);
		expect(finishLength([9, 8, 7, 6, 5, 4])).toBe(10);
		expect(finishLength([0, 0, 0, 0, 0, 0])).toBe(0);
	});
	it('compte un retour d’arômes tardif', () => {
		expect(finishLength([8, 1, 1, 1, 6, 0])).toBeGreaterThan(8);
	});
	it('traduit l’ancienne note de 1 à 5 en courbe de plus en plus longue', () => {
		const lengths = ([1, 2, 3, 4, 5] as const).map((length) => finishLength(finishFromLength(length)));
		expect(lengths).toEqual(lengths.toSorted((a, b) => a - b));
		expect(new Set(lengths).size).toBe(5);
		expect(finishFromLength(3)).toHaveLength(finishSeconds.length);
	});
	it('relit une courbe notée sur douze secondes, sans sa fin', () => {
		expect(readFinish([9, 8, 7, 6, 5, 4, 3])).toEqual([9, 8, 7, 6, 5, 4]);
		expect(readFinish([9, 8, 7, 6, 5, 4])).toEqual([9, 8, 7, 6, 5, 4]);
		expect([[9, 8], [1, 2, 3, 4, 5, 99], 'x', undefined].map(readFinish)).toEqual(Array(4).fill(undefined));
	});
	it('trouve le cercle et l’intensité sous le doigt', () => {
		expect([-20, 0, 24, 26, 300, 900].map((x) => nearestSecond(x, 300))).toEqual([0, 0, 0, 0, 5, 5]);
		expect([-5, 0, 100, 151, 200, 260].map((y) => intensityAt(y, 200))).toEqual([10, 10, 5, 2, 0, 0]);
	});
});
