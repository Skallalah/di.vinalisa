import { describe, expect, it } from 'vitest';
import { describeWine } from './format.ts';
import { tastedWines } from './tasted-wines.ts';

describe('catalogue des dégustations Di.Vinalisa', () => {
	it('contient 17 vins : 6, 7 et 4 par séance', () => {
		const bySession = [1, 2, 3].map((n) => tastedWines.filter((wine) => wine.session === n).length);
		expect(bySession).toEqual([6, 7, 4]);
		expect(new Set(tastedWines.map((wine) => wine.id)).size).toBe(17);
	});
	it('donne un seul cépage dominant à chaque vin', () => {
		for (const wine of tastedWines)
			expect(wine.grapes.filter((grape) => grape.isDominant), wine.id).toHaveLength(1);
	});
	it('couvre huit régions et laisse Les Gouyats sans région', () => {
		expect(new Set(tastedWines.map((wine) => wine.region).filter(Boolean)).size).toBe(8);
		expect(tastedWines.find((wine) => wine.id === 'gouyats')?.region).toBeUndefined();
	});
	it('omet les données absentes au lieu de les laisser vides', () => {
		for (const wine of tastedWines)
			for (const [field, value] of Object.entries(wine)) expect(value, `${wine.id}.${field}`).toBeTruthy();
	});
});

describe('describeWine', () => {
	it('réunit domaine et millésime sans laisser de trou', () => {
		expect(describeWine({ estate: 'Domaine Michel', vintage: 2022 })).toBe('Domaine Michel, 2022');
		expect(describeWine({ estate: 'Domaine de Villargeau' })).toBe('Domaine de Villargeau');
		expect(describeWine({ vintage: 2022 })).toBe('2022');
		expect(describeWine({})).toBe('');
	});
});
