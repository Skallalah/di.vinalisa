import { expect, it } from 'vitest';
import { halveRelief, strikeRelief } from './cap-relief.ts';

const size = 32;
const square = new Uint8ClampedArray(size * size * 4);
for (let y = 10; y < 22; y++) for (let x = 10; x < 22; x++) square.fill(255, (y * size + x) * 4, (y * size + x) * 4 + 4);

it('adoucit les bords du relief sans toucher au dessin net', () => {
	const relief = strikeRelief(square, size, 1);
	const at = (x: number, y: number) => [relief[(y * size + x) * 2], relief[(y * size + x) * 2 + 1]];
	expect(at(16, 16)[0]).toBeCloseTo(1);
	expect(at(2, 2)).toEqual([0, 0]);
	expect(at(9, 16)[0]).toBeGreaterThan(0.05);
	expect(at(9, 16)[0]).toBeLessThan(0.5);
	expect(at(9, 16)[1]).toBe(0);
	expect(at(9, 16)[0]).toBeCloseTo(at(22, 16)[0]);
});

it('la version réduite garde la moyenne de chaque carré de quatre pixels', () => {
	const pairs = new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]);
	expect([...halveRelief(pairs, 2)]).toEqual([0.5, 0.5]);
});
