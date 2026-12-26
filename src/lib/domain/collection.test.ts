import { describe, expect, it } from 'vitest';
import { groupWines, normalizeGrape, normalizeRegion } from './collection.ts';
import { describeStats } from './format.ts';
import { regionNames } from './regions.ts';
import { tastedWines } from './tasted-wines.ts';
import type { Wine } from './wine.ts';
import { regionShapes } from '../map/france.ts';

const wine = (patch: Partial<Wine>): Wine => ({ id: 'w', title: 'x', type: 'red', grapes: [], ...patch });
const total = (groups: { wines: readonly Wine[] }[]) => groups.reduce((sum, group) => sum + group.wines.length, 0);

describe('par région', () => {
	const groups = groupWines(tastedWines, 'region');
	it('range chaque vin une seule fois, les régions inconnues à la fin', () => {
		expect(total(groups)).toBe(17);
		expect(groups.at(-1)).toMatchObject({ name: 'Région à confirmer', wines: [{ id: 'gouyats' }] });
		expect(groups).toHaveLength(9);
	});
	it('suit l’ordre alphabétique français et compte par type', () => {
		const names = groups.slice(0, -1).map((group) => group.name);
		expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b, 'fr')));
		expect(groups.find((group) => group.name === 'Loire')!.stats).toMatchObject({ red: 0, sparkling: 2 });
	});
	it('réunit les écritures d’une même région', () => {
		const wines = ['Val de Loire', 'loire', 'Loire '].map((region) => wine({ region }));
		expect(groupWines(wines, 'region').map(({ name, wines }) => [name, wines.length])).toEqual([['Loire', 3]]);
		expect(['Bordeaux', 'Vallée du Rhône', 'Languedoc', 'Périgord', 'Ailleurs'].map(normalizeRegion)).toEqual(
			['Bordelais', 'Rhône', 'Languedoc-Roussillon', 'Sud-Ouest', 'Ailleurs']
		);
	});
});

describe('par cépage', () => {
	it('montre un assemblage sous chacun de ses cépages, une seule fois', () => {
		const blend = wine({ grapes: ['Syrah', 'Grenache', 'syrah'].map((name, i) => ({ name, isDominant: i === 0 })) });
		expect(groupWines([blend], 'grape').map(({ name, wines }) => [name, wines.length])).toEqual([['Grenache', 1], ['Syrah', 1]]);
	});
	it('réunit les écritures d’un même cépage', () => {
		expect(['sauvignon', 'CHENIN', 'mourvedre', 'pinot noir', 'poulsard'].map(normalizeGrape)).toEqual(
			['Sauvignon blanc', 'Chenin blanc', 'Mourvèdre', 'Pinot noir', 'Poulsard']
		);
	});
	it('range un vin sans cépage à la fin', () => {
		const groups = groupWines([wine({}), wine({ grapes: [{ name: 'Merlot', isDominant: true }] })], 'grape');
		expect(groups.map((group) => group.name)).toEqual(['Merlot', 'Cépage à préciser']);
	});
});

it('la carte dessine les douze régions', () => {
	expect(regionShapes.map((shape) => shape.name).toSorted()).toEqual([...regionNames].toSorted());
	expect(regionShapes.every((shape) => shape.path.startsWith('M'))).toBe(true);
});

it('résume un groupe en toutes lettres', () => {
	expect(describeStats({ red: 2, white: 1, sparkling: 0 })).toBe('2 rouges et 1 blanc');
	expect(describeStats({ red: 0, white: 0, sparkling: 1 })).toBe('1 effervescent');
	expect(describeStats({ red: 1, white: 2, sparkling: 3 })).toBe('1 rouge, 2 blancs et 3 effervescents');
});
