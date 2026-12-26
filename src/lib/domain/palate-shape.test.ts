import { describe, expect, it } from 'vitest';
import { nearestAxis, pointAt, radiusOf, valueAt } from './palate-shape.ts';

describe('la goutte de la bouche', () => {
	it('place la première branche en haut et tourne dans le sens horaire', () => {
		const top = pointAt(0, 6, 1);
		expect(top.x).toBeCloseTo(0);
		expect(top.y).toBeCloseTo(-1);
		expect(pointAt(1, 4, 1).x).toBeCloseTo(1);
	});
	it('retrouve la branche et la valeur sous le doigt', () => {
		for (const count of [5, 6])
			for (let axis = 0; axis < count; axis++)
				for (const value of [1, 2, 3, 4, 5] as const) {
					const { x, y } = pointAt(axis, count, radiusOf(value));
					expect(nearestAxis(x, y, count)).toBe(axis);
					expect(valueAt(x, y, axis, count)).toBe(value);
				}
	});
	it('reste dans l’échelle au centre, au-delà du bord et du côté opposé', () => {
		expect(valueAt(0, 0, 0, 6)).toBe(1);
		expect(valueAt(0, -9, 0, 6)).toBe(5);
		expect(valueAt(0, 9, 0, 6)).toBe(1);
	});
	it('rend la branche du haut juste à gauche de la verticale', () => {
		expect(nearestAxis(-0.05, -1, 6)).toBe(0);
	});
});
