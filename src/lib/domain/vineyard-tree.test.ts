import { expect, it } from 'vitest';
import { loadAtlas } from '../map/atlas.ts';
import { regionNames, type RegionName } from './regions.ts';
import { countAppellations, vineyardOf } from './vineyard-tree.ts';

const show = async (region: RegionName, slug?: string) => {
	const atlas = await loadAtlas(region);
	const { lists } = vineyardOf(atlas, atlas.areas.find((area) => area.slug === slug), true);
	return Object.fromEntries(lists.map(({ title, rows }) => [title, rows.map(({ entry }) => entry.name)]));
};

it('du plus large au plus précis, sans qu’un cru sorte de son AOC', async () => {
	const nantais = await show('Loire', 'pays-nantais');
	expect(Object.keys(nantais)).toEqual(['AOC régionales', 'AOC sous-régionales', 'AOC locales']);
	expect(nantais['AOC sous-régionales']).toContain('Muscadet');
	expect(nantais['AOC locales']).toContain('Muscadet Sèvre-et-Maine');
	expect(Object.values(nantais).flat()).not.toContain('Clisson');
	expect(Object.values(await show('Bourgogne', 'cote-de-nuits')).flat()).not.toContain('Chambertin');
	expect(Object.keys(await show('Jura'))).toEqual(['AOC régionales', 'AOC locales']);
});
it('les crus du Haut-Rhin se rangent sous Alsace Grand Cru', async () => {
	expect((await show('Alsace', 'haut-rhin'))['AOC régionales']).toContain('Alsace Grand Cru');
});
it('dans le dossier d’une sous-région, les AOC régionales ne se répètent pas', async () => {
	const atlas = await loadAtlas('Loire');
	expect(vineyardOf(atlas, atlas.areas[0]).lists.map(({ title }) => title)).not.toContain('AOC régionales');
});
it('chaque AOC et chaque cru se retrouve une fois au moins', async () => {
	for (const name of regionNames) {
		const atlas = await loadAtlas(name);
		const seen = new Set([undefined, ...atlas.areas].flatMap((area) => vineyardOf(atlas, area).lists.flatMap(({ rows }) => rows.flatMap(({ entry, crus }) => [entry, ...crus.flatMap(({ entries }) => entries)]))));
		expect(atlas.appellations.filter((entry) => !seen.has(entry)).map((entry) => entry.name), name).toEqual([]);
	}
});
it('une zone de Champagne n’a pas d’AOC à elle', async () => {
	const atlas = await loadAtlas('Champagne');
	expect(atlas.areas.map((area) => countAppellations(atlas, area))).toEqual([0, 0, 0, 1]);
});
