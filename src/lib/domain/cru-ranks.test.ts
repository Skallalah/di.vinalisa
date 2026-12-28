import { expect, it } from 'vitest';
import { regionNames } from './regions.ts';
import { loadAtlas } from '../map/atlas.ts';
import { cruRanks } from './cru-ranks.ts';

const all = (await Promise.all(regionNames.map(loadAtlas))).flatMap(({ name: region, appellations }) => appellations.map((entry) => ({ region, ...entry })));
const ranksOf = (name: string) => cruRanks(all.find((entry) => entry.name === name)!);

it('une AOC porte les crus sous lesquels elle existe', () => {
	expect(ranksOf('Meursault')).toEqual(['premier']);
	expect(ranksOf('Montrachet')).toEqual(['grand']);
	expect(ranksOf('Champagne')).toEqual(['grand', 'premier']);
	expect(ranksOf('Brand')).toEqual(['grand']);
	expect(ranksOf('Quarts de Chaume')).toEqual(['grand']);
	for (const name of ['Marsannay', 'Pauillac', 'Vouvray', 'Alsace', 'Clisson']) expect(ranksOf(name), name).toEqual([]);
});
it('chaque premier cru connu a son AOC sur la carte', () => {
	const count = (region: string) => all.filter((entry) => entry.region === region && cruRanks(entry).includes('premier')).length;
	expect([count('Bourgogne'), count('Loire'), count('Champagne')]).toEqual([31, 1, 1]);
});
