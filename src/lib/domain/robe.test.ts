import { describe, expect, test } from 'vitest';
import { computeRobeAppearance, robeHues, type Robe, type Scale } from './robe.ts';

const steps: Scale[] = [1, 2, 3, 4, 5];
const base: Robe = { hue: 'grenat', intensity: 3, clarity: 3, viscosity: 3 };
const isStrictlyIncreasing = (values: number[]) =>
	values.every((value, index) => index === 0 || value > values[index - 1]);

test('les teintes suivent la charte', () => {
	expect(robeHues.red.map((hue) => [hue.label, hue.colorHex])).toEqual([
		['Pourpre', '#5c1130'], ['Grenat', '#913438'], ['Rubis', '#b84949'], ['Tuilé', '#ad603d']
	]);
	expect(robeHues.white.map((hue) => [hue.label, hue.colorHex])).toEqual([
		['Argenté', '#f0edbb'], ['Jaune pâle', '#f6e8a5'], ['Jaune or', '#eabd3e'], ['Ambré', '#bf782e']
	]);
});

describe('apparence', () => {
	test('l’intensité rend le vin plus opaque', () => {
		expect(isStrictlyIncreasing(steps.map((intensity) => computeRobeAppearance({ ...base, intensity }).opacity))).toBe(true);
	});
	test('la limpidité retire le trouble, jusqu’à zéro', () => {
		const haze = steps.map((clarity) => computeRobeAppearance({ ...base, clarity }).haze);
		expect(isStrictlyIncreasing([...haze].reverse())).toBe(true);
		expect(haze[4]).toBe(0);
	});
	test('la viscosité fait apparaître des larmes', () => {
		expect(isStrictlyIncreasing(steps.map((viscosity) => computeRobeAppearance({ ...base, viscosity }).legs))).toBe(true);
	});
	test('un blanc est plus transparent qu’un rouge', () => {
		expect(computeRobeAppearance({ ...base, hue: 'jaune-or' }).opacity).toBeLessThan(computeRobeAppearance(base).opacity);
	});
	test('la couleur est celle de la teinte et les valeurs restent entre 0 et 1', () => {
		for (const { id, colorHex } of [...robeHues.red, ...robeHues.white])
			for (const step of steps) {
				const look = computeRobeAppearance({ hue: id, intensity: step, clarity: step, viscosity: step });
				expect(look.colorHex).toBe(colorHex);
				for (const value of [look.opacity, look.haze, look.legs]) {
					expect(value).toBeGreaterThanOrEqual(0);
					expect(value).toBeLessThanOrEqual(1);
				}
			}
	});
});
