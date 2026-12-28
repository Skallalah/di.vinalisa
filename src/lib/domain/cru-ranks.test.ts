import { expect, it } from 'vitest';
import { regionNames, type RegionName } from './regions.ts';
import { loadAtlas } from '../map/atlas.ts';
import type { Atlas } from './atlas.ts';
import { cruGroups, parentsOf } from './cru-ranks.ts';

const atlases = Object.fromEntries(await Promise.all(regionNames.map(async (name) => [name, await loadAtlas(name)]))) as Record<RegionName, Atlas>;
const groupsOf = (region: RegionName, name: string, area?: string) =>
	cruGroups(atlases[region], atlases[region].appellations.find((entry) => entry.name === name)!, area).map(({ title, entries }) => [title, entries.length]);

it('une AOC réunit ses crus, du plus grand au plus simple', () => {
	expect(groupsOf('Loire', 'Muscadet Sèvre-et-Maine')).toEqual([['Crus communaux', 5]]);
	expect(groupsOf('Loire', 'Coteaux du Layon')).toEqual([['Grands crus', 1], ['Premiers crus', 1], ['Communes', 6]]);
	expect(groupsOf('Bourgogne', 'Vosne-Romanée')).toEqual([['Grands crus', 8], ['Premiers crus', 0]]);
	expect(groupsOf('Alsace', 'Alsace Grand Cru')).toEqual([['Grands crus', 51]]);
	expect(groupsOf('Alsace', 'Alsace Grand Cru', 'bas-rhin')).toEqual([['Grands crus', 14]]);
	expect(groupsOf('Champagne', 'Champagne')).toEqual([['Grands crus', 0], ['Premiers crus', 0]]);
	for (const [region, name] of [['Bourgogne', 'Marsannay'], ['Bordelais', 'Pauillac'], ['Loire', 'Vouvray']] as const) expect(groupsOf(region, name), name).toEqual([]);
});
it('chaque cru a sa place sous une AOC de la carte, parfois sous deux', () => {
	for (const name of regionNames)
		for (const entry of atlases[name].appellations)
			if (entry.within || entry.level === 'grand-cru' || entry.level === 'cru' || /cru\b/i.test(entry.name))
				if (entry.name !== 'Alsace Grand Cru') expect(parentsOf(atlases[name], entry).length, `${name}, ${entry.name}`).toBeGreaterThan(0);
	const montrachet = atlases.Bourgogne.appellations.find(({ name }) => name === 'Montrachet')!;
	expect(parentsOf(atlases.Bourgogne, montrachet).map(({ name }) => name)).toEqual(['Puligny-Montrachet', 'Chassagne-Montrachet']);
});
