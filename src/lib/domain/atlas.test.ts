import { describe, expect, it } from 'vitest';
import { loadAtlas, loadDetails, loadGround } from '../map/atlas.ts';
import { appellationLists, areaFacts, bottlesIn, findPlace, frameBox, groundBox, placeHref, placeLabels, regionFacts, spreadLabels, standBottles, stepsTo, type Atlas } from './atlas.ts';
import { appellationKey } from './collection.ts';
import { regionGuides } from './region-guide.ts';
import { regionNames, type RegionName } from './regions.ts';
import { subRegions } from './sub-regions.ts';
import { tastedWines } from './tasted-wines.ts';

const atlases = Object.fromEntries(await Promise.all(regionNames.map(async (name) => [name, await loadAtlas(name)]))) as Record<RegionName, Atlas>;
const loire = atlases.Loire;

describe('les cartes', () => {
	it('chaque sous-région et chacune de ses AOC est sur la carte de sa région', () => {
		for (const name of regionNames) {
			const atlas = atlases[name];
			for (const { name: area, appellations } of subRegions[name]) {
				const slug = atlas.areas.find((entry) => entry.name === area)?.slug ?? (atlas.areas.length ? undefined : '');
				expect(slug, `${name}, ${area}`).toBeDefined();
				const drawn = new Set(atlas.appellations.filter((entry) => entry.area === slug).map((entry) => appellationKey(entry.name)));
				expect(appellations.filter((entry) => !drawn.has(appellationKey(entry))), `${name}, ${area}`).toEqual([]);
			}
		}
	});
	it('chaque AOC a une adresse à elle', () => {
		for (const name of regionNames) {
			const { appellations } = atlases[name];
			const addresses = appellations.map((entry) => `${entry.area ?? 'aoc'}/${entry.slug}`);
			expect(new Set(addresses).size, name).toBe(addresses.length);
		}
	});
	it('une AOC ne porte que ce que nos fichiers donnent : des vins et des cépages, en Loire seulement', () => {
		const allowed = new Set(['slug', 'name', 'area', 'level', 'within', 'anchor', 'box', 'path', 'wines', 'grapes']);
		for (const name of regionNames)
			for (const entry of atlases[name].appellations) {
				expect(Object.keys(entry).filter((key) => !allowed.has(key)), entry.name).toEqual([]);
				if (name !== 'Loire') expect([entry.wines, entry.grapes], entry.name).toEqual([undefined, undefined]);
			}
		expect(loire.appellations.find(({ slug }) => slug === 'cheverny')).toMatchObject({ wines: [{ style: 'red' }, { style: 'white' }, { style: 'rose' }] });
	});
});

describe('se déplacer', () => {
	it('une adresse mène à la région, à la sous-région ou à l’AOC', () => {
		expect(findPlace(loire, '')).toEqual({ kind: 'region' });
		expect(findPlace(loire, 'anjou-et-saumur')).toMatchObject({ kind: 'area', area: { name: 'Anjou et Saumur' } });
		expect(findPlace(loire, 'anjou-et-saumur/savennieres')).toMatchObject({ kind: 'appellation', area: { name: 'Anjou et Saumur' }, appellation: { name: 'Savennières' } });
		expect(findPlace(loire, 'aoc/cremant-de-loire')).toMatchObject({ kind: 'appellation', area: undefined });
		expect(findPlace(loire, 'atlantide')).toBeUndefined();
		expect(findPlace(loire, 'touraine/savennieres')).toBeUndefined();
	});
	it('l’adresse d’un lieu y ramène, et le fil dit par où l’on est passé', () => {
		const place = findPlace(loire, 'anjou-et-saumur/savennieres')!;
		expect(placeHref('Loire', place)).toBe('/regions/loire/anjou-et-saumur/savennieres');
		expect(stepsTo('Loire', loire, place)).toEqual([
			{ name: 'Loire', href: '/regions/loire' },
			{ name: 'Anjou et Saumur', href: '/regions/loire/anjou-et-saumur' },
			{ name: 'Savennières', href: '/regions/loire/anjou-et-saumur/savennieres' }
		]);
	});
	it('un cru passe par son AOC', () => {
		expect(stepsTo('Loire', loire, findPlace(loire, 'pays-nantais/clisson')!).map(({ name }) => name)).toEqual(['Loire', 'Pays nantais', 'Muscadet Sèvre-et-Maine', 'Clisson']);
	});
});

describe('les mêmes informations à chaque niveau', () => {
	it('une sous-région réunit les vins et les cépages de ses AOC', () => {
		const facts = areaFacts(loire, loire.areas.find(({ slug }) => slug === 'anjou-et-saumur')!, regionGuides.Loire);
		expect(facts.wines.map(({ style }) => style)).toEqual(['red', 'white', 'rose', 'sparkling', 'sweet']);
		expect(facts.grapes[0]).toBe('Chenin blanc');
		expect([facts.climate, facts.soils]).toEqual([undefined, undefined]);
	});
	it('les cépages publiés pour une sous-région s’y retrouvent', () => {
		const area = atlases.Rhône.areas.find(({ name }) => name === 'Rhône septentrional')!;
		expect(areaFacts(atlases.Rhône, area, regionGuides.Rhône).grapes).toEqual(['Syrah', 'Viognier', 'Marsanne', 'Roussanne']);
	});
	it('une région ne dit que ce que sa fiche publie', () => {
		expect(regionFacts(atlases.Alsace, regionGuides.Alsace).climate).toBe(regionGuides.Alsace.climate);
		expect(regionFacts(atlases.Savoie, regionGuides.Savoie)).toEqual({ wines: [], grapes: [], climate: undefined, soils: undefined });
	});
});

describe('les AOC à lister', () => {
	const areaOf = (name: RegionName, slug: string) => atlases[name].areas.find((entry) => entry.slug === slug)!;
	it('chaque sous-région qui a des AOC en numérote au moins une', () => {
		for (const name of regionNames)
			for (const area of atlases[name].areas)
				if (atlases[name].appellations.some((entry) => entry.area === area.slug))
					expect(appellationLists(atlases[name], area)[0].isNumbered, area.name).toBe(true);
	});
	it('une zone de Champagne sans AOC à elle montre celles de la région', () => {
		expect(appellationLists(atlases.Champagne, areaOf('Champagne', 'montagne-de-reims')).flatMap(({ entries }) => entries.map(({ name }) => name))).toContain('Champagne');
	});
});

describe('la France entière sous chaque carte', () => {
	it('chaque région tient dans la France, à sa place', async () => {
		const ground = await loadGround();
		const [left, top, right, bottom] = ground.box;
		for (const name of regionNames) {
			const box = groundBox(atlases[name], ground.box);
			const [x0, y0, x1, y1] = atlases[name].box;
			expect(x0 > box[0] - 1 && y0 > box[1] - 1 && x1 < box[2] + 1 && y1 < box[3] + 1, name).toBe(true);
			// La même France, à l'échelle de chaque carte.
			expect((box[2] - box[0]) * atlases[name].unit).toBeCloseTo((right - left) * 1000, 0);
			expect((box[3] - box[1]) * atlases[name].unit).toBeCloseTo((bottom - top) * 1000, 0);
		}
	});
	it('de près, une AOC montre ses vraies vignes et ses villages', async () => {
		const details = (await loadDetails('Loire', 'touraine'))!;
		expect(details.vines.vouvray).toMatch(/^M/);
		expect(details.villages.map(({ name }) => name)).toContain('Vouvray');
		expect(await loadDetails('Champagne', 'montagne-de-reims')).toBeUndefined();
	});
});

describe('les crus d’une AOC', () => {
	it('se listent après les AOC numérotées de leur sous-région', () => {
		const area = loire.areas.find(({ slug }) => slug === 'pays-nantais')!;
		const [numbered, ...others] = appellationLists(loire, area);
		expect(numbered).toMatchObject({ isNumbered: true, title: undefined });
		expect(numbered.entries.map(({ name }) => name)).toContain('Fiefs vendéens');
		expect(others.find(({ title }) => title === 'Crus')!.entries.map(({ name }) => name)).toEqual(expect.arrayContaining(['Clisson', 'Brem']));
	});
	it('ceux d’Alsace restent numérotés : ils sont la carte', () => {
		expect(appellationLists(atlases.Alsace, atlases.Alsace.areas[0])[0]).toMatchObject({ isNumbered: true, title: 'Grands crus' });
	});
});

describe('la carte à l’écran', () => {
	const view = { width: 393, height: 380 };
	it('un lieu tient entier dans le cadre, au-dessous de la place des bouteilles', () => {
		for (const { box } of loire.areas) {
			const { x, y, scale } = frameBox(box, view, { top: 80, side: 30, bottom: 20 });
			expect(box[0] * scale + x).toBeGreaterThanOrEqual(29.9);
			expect(box[2] * scale + x).toBeLessThanOrEqual(363.1);
			expect(box[1] * scale + y).toBeGreaterThanOrEqual(79.9);
			expect(box[3] * scale + y).toBeLessThanOrEqual(360.1);
		}
	});
	it('un lieu minuscule garde du paysage autour de lui', () => {
		expect(frameBox([10, 10, 10.1, 10.1], view, { top: 0, side: 0, bottom: 0 }, 40).scale).toBe(40);
	});
	it('les étiquettes s’écartent sans se recouvrir ni sortir du cadre', () => {
		const spots = Array.from({ length: 38 }, (_, index) => ({ x: 190 + (index % 3) * 4, y: 40 + index * 7, width: 20, height: 20 }));
		const spread = spreadLabels(spots, view);
		for (const [index, a] of spread.entries()) {
			expect(a.x - 10).toBeGreaterThanOrEqual(0);
			expect(a.x + 10).toBeLessThanOrEqual(view.width);
			for (const b of spread.slice(index + 1)) expect(Math.abs(a.x - b.x) > 18.5 || Math.abs(a.y - b.y) > 18.5).toBe(true);
		}
	});
	it('une étiquette se pose sur un grand vignoble, à côté d’un petit, jamais sur une bouteille', () => {
		const label = { width: 80, height: 30 };
		const small = { box: [100, 100, 116, 116] as const, anchor: [108, 108] as const, ...label };
		const large = { box: [100, 160, 300, 320] as const, anchor: [200, 240] as const, ...label };
		const frame = { x: 0, y: 0, scale: 1 };
		const [beside, on] = placeLabels([small, large], [], frame, view);
		expect(Math.abs(beside.x - 108) >= 48 || Math.abs(beside.y - 108) >= 23).toBe(true);
		expect(on).toMatchObject({ x: 200, y: 240, at: { x: 200, y: 240 } });
		const [aside] = placeLabels([large], [{ x: 200, y: 230, width: 30, height: 70 }], frame, view);
		expect(Math.abs(aside.x - 200) >= 55 || Math.abs(aside.y - 230) >= 50).toBe(true);
	});
	it('des bouteilles voisines s’écartent sans sortir de l’écran', () => {
		const size = { width: 44, height: 96 };
		const spots = [{ x: 100, y: 200 }, { x: 102, y: 204 }, { x: 101, y: 198 }, { x: 390, y: 200 }];
		const stood = standBottles(spots, size, view.width);
		stood.forEach((a, i) => {
			expect(a.x).toBeGreaterThanOrEqual(size.width / 2);
			expect(a.x).toBeLessThanOrEqual(view.width - size.width / 2);
			for (const b of stood.slice(i + 1))
				expect(Math.abs(a.x - b.x) >= size.width - 0.5 || Math.abs(a.y - b.y) >= size.height).toBe(true);
		});
	});
	it('une bouteille se tient sur son AOC, au niveau où l’on se trouve', () => {
		const wines = tastedWines.filter(({ region }) => region === 'Loire');
		const at = (path: string) => bottlesIn(loire, findPlace(loire, path)!, wines).map(({ wine }) => wine.id);
		expect(at('')).toHaveLength(wines.length);
		expect(at('touraine')).toContain('cheverny');
		expect(at('touraine/cheverny')).toEqual(['cheverny']);
		expect(at('centre-loire')).not.toContain('cheverny');
		const cheverny = bottlesIn(loire, { kind: 'region' }, wines).find(({ wine }) => wine.id === 'cheverny')!;
		expect(cheverny.at).toEqual(loire.appellations.find(({ slug }) => slug === 'cheverny')!.anchor);
	});
});
