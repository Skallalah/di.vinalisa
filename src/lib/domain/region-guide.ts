import { findAroma } from './aromas.ts';
import { appellationKey, normalizeRegion } from './collection.ts';
import { regionNames, type RegionName } from './regions.ts';
import { subRegions } from './sub-regions.ts';
import type { TastingNote } from './tasting-note.ts';
import { terroirs } from './terroirs.ts';
import { wineLabel } from './wine-label.ts';
import type { Wine } from './wine.ts';

export interface Share {
	name: string;
	percent: number;
}
export type BottleStyle = 'red' | 'white' | 'rose' | 'sparkling' | 'sweet';
export type StatKind = 'area' | 'growers' | 'bottles' | 'organic' | 'export';

/** Une information absente reste absente : l'écran garde son titre et le signale. */
export interface RegionGuide {
	climate?: string;
	soils?: string;
	/** Ce que ses vins ont de particulier. */
	style?: string;
	stats?: readonly { kind: StatKind; value: string; label: string }[];
	production?: readonly { style: BottleStyle; percent: number; label?: string }[];
	vintages?: readonly number[];
	/** Le nombre d'AOC publié, souvent plus grand que la liste. */
	appellationCount?: number;
	/** Des sous-régions citées sans AOC propre. */
	districts?: readonly string[];
	appellations: readonly { area?: string; names: readonly string[]; note?: string }[];
	appellationShares?: readonly Share[];
	grapes: readonly { area?: string; names: readonly string[]; note?: string }[];
	grapeShares?: readonly { label?: string; shares: readonly Share[] }[];
	source?: string;
}

const shares = (values: Record<string, number>): Share[] => Object.entries(values).map(([name, percent]) => ({ name, percent }));

/** Contenus de la Gazette et des publications Di.Vinalisa, repris tels que publiés. On n'y ajoute aucun fait. */
export const regionGuides: Record<RegionName, RegionGuide> = {
	Alsace: {
		climate: 'Semi-continental, sec et ensoleillé grâce à la protection des Vosges.',
		soils: 'Une grande diversité : granite, calcaire, schiste, grès et argile.',
		style: 'Le cépage est indiqué sur la bouteille bien plus souvent que dans les autres régions.',
		stats: [
			{ kind: 'area', value: '15 500', label: 'hectares' },
			{ kind: 'growers', value: '4 500', label: 'producteurs' },
			{ kind: 'bottles', value: '150 M', label: 'bouteilles par an' },
			{ kind: 'organic', value: '20 %', label: 'en bio' },
			{ kind: 'export', value: '42 %', label: 'à l’export' }
		],
		production: [{ style: 'red', percent: 10 }, { style: 'white', percent: 70 }, { style: 'sparkling', percent: 20 }],
		vintages: [1983, 1985, 1986, 1989, 1990, 1995, 1996, 1999, 2005, 2007, 2008, 2012],
		appellationCount: 3,
		appellations: [
			{
				names: ['Alsace', 'Alsace Grand Cru', 'Crémant d’Alsace'],
				note: 'Alsace est parfois complétée par une commune ou un lieu-dit. Alsace Grand Cru réunit 51 grands crus.'
			}
		],
		appellationShares: shares({ Alsace: 71, 'Crémant d’Alsace': 25, 'Alsace Grand Cru': 4 }),
		grapes: [],
		grapeShares: [
			{ shares: shares({ 'Pinot blanc': 24, Riesling: 21, Gewurztraminer: 16, 'Pinot gris': 14, Sylvaner: 10, 'Pinot noir': 10, Autres: 3 }) }
		],
		source: 'La Gazette, p. 14 ; publications Di.Vinalisa, p. 28 à 32'
	},
	Bordelais: {
		production: [{ style: 'red', percent: 89, label: 'Rouge et rosé' }, { style: 'white', percent: 11 }],
		vintages: [1989, 1990, 1995, 1996, 1998, 2000, 2003, 2005, 2008, 2009, 2010, 2015, 2016],
		appellationCount: 45,
		appellations: [
			{ area: 'AOC régionales', names: ['Bordeaux', 'Bordeaux supérieur', 'Crémant de Bordeaux'] },
			{ area: 'AOC sous-régionales', names: ['Graves', 'Médoc', 'Haut-Médoc', 'Blaye', 'Entre-deux-Mers', 'Côtes de Bourg'] },
			{ area: 'AOC communales', names: ['Saint-Émilion', 'Pomerol', 'Pessac-Léognan', 'Margaux'] }
		],
		grapes: [],
		grapeShares: [
			{ label: 'En rouge', shares: shares({ Merlot: 65, 'Cabernet Sauvignon': 23, 'Cabernet franc': 10, Autres: 2 }) },
			{ label: 'En blanc', shares: shares({ Sémillon: 49, 'Sauvignon blanc': 43, Muscadelle: 6 }) }
		],
		source: 'La Gazette, p. 18'
	},
	Bourgogne: {
		soils: 'Calcaro-marneux.',
		style: 'Le Pinot noir y donne une robe claire.',
		production: [{ style: 'red', percent: 46 }, { style: 'white', percent: 32 }, { style: 'rose', percent: 13 }, { style: 'sparkling', percent: 1 }],
		vintages: [1985, 1990, 1993, 1996, 1999, 2000, 2002, 2005, 2009, 2010, 2012, 2015, 2016],
		appellationCount: 84,
		appellations: [
			{ area: 'AOC régionale', names: ['Bourgogne'] },
			{ area: 'Chablis', names: ['Chablis', 'Petit Chablis'] },
			{ area: 'Côte de Nuits', names: ['Marsannay', 'Gevrey-Chambertin', 'Vosne-Romanée', 'Nuits-Saint-Georges'] },
			{ area: 'Côte de Beaune', names: ['Pommard', 'Meursault', 'Puligny-Montrachet'] },
			{ area: 'Côte chalonnaise', names: ['Bouzeron', 'Rully', 'Mercurey', 'Montagny'] },
			{ area: 'Mâconnais', names: ['Viré-Clessé', 'Pouilly-Fuissé'] }
		],
		grapes: [],
		grapeShares: [{ shares: shares({ Chardonnay: 51, 'Pinot noir': 40, Aligoté: 6, Gamay: 2 }) }],
		source: 'La Gazette, p. 7 et 16 ; publications Di.Vinalisa, p. 2, 20 et 41'
	},
	Champagne: {
		soils: 'Crayeux.',
		style: 'Le Pinot noir y donne des blancs de noirs et entre dans les assemblages.',
		production: [{ style: 'red', percent: 5 }, { style: 'rose', percent: 5 }, { style: 'sparkling', percent: 90 }],
		vintages: [1982, 1985, 1988, 1989, 1990, 1995, 1996, 1998, 2002, 2004, 2008, 2012],
		districts: ['Montagne de Reims', 'Vallée de la Marne', 'Côte des Blancs', 'Côte de Sézanne', 'Côte des Bars'],
		appellations: [{ names: ['Champagne'] }],
		grapes: [],
		grapeShares: [{ shares: shares({ 'Pinot noir': 38, Meunier: 32, Chardonnay: 30 }) }],
		source: 'La Gazette, p. 15 ; publications Di.Vinalisa, p. 20 et 41'
	},
	Corse: {
		production: [{ style: 'red', percent: 29 }, { style: 'white', percent: 14 }, { style: 'rose', percent: 57 }],
		vintages: [1989, 2006, 2009],
		appellationCount: 9,
		appellations: [
			{ area: 'AOC régionale', names: ['Corse'], note: 'La moitié du vignoble en AOC.' },
			{ area: 'Crus', names: ['Patrimonio', 'Ajaccio'] },
			{
				area: 'AOC villages',
				names: ['Corse Calvi', 'Corse Sartène', 'Corse Figari', 'Corse Porto-Vecchio', 'Corse Coteaux du Cap Corse', 'Muscat du Cap Corse']
			}
		],
		grapes: [],
		grapeShares: [{ shares: shares({ Nielluccio: 35, Vermentino: 17, Sciaccarello: 15, Autres: 33 }) }],
		source: 'La Gazette, p. 22'
	},
	Jura: {
		style: 'Le vin jaune, à la robe ambrée.',
		production: [{ style: 'red', percent: 39, label: 'Rouge et rosé' }, { style: 'white', percent: 61 }],
		vintages: [1989, 1990, 1996, 2003, 2005, 2006, 2010, 2011],
		appellationCount: 7,
		appellations: [{ names: ['Arbois', 'Château-Chalon', 'L’Étoile', 'Côtes du Jura', 'Macvin du Jura', 'Marc du Jura', 'Crémant du Jura'] }],
		grapes: [],
		grapeShares: [{ shares: shares({ Chardonnay: 45, Poulsard: 25, Savagnin: 15, 'Pinot noir': 10, Trousseau: 5 }) }],
		source: 'La Gazette, p. 24 ; publications Di.Vinalisa, p. 34'
	},
	'Languedoc-Roussillon': {
		soils: 'Calcaires, cités à propos du Chardonnay.',
		production: [{ style: 'red', percent: 70 }, { style: 'white', percent: 13 }, { style: 'rose', percent: 17 }],
		vintages: [1985, 1988, 1989, 1990, 1991, 1995, 1998, 2001, 2004, 2005, 2006, 2010, 2011, 2012],
		appellationCount: 28,
		appellations: [
			{ area: 'Languedoc', names: ['Languedoc', 'Clairette du Languedoc', 'Corbières', 'Faugères', 'Fitou', 'Minervois', 'Saint-Chinian'] },
			{ area: 'Roussillon', names: ['Banyuls', 'Collioure', 'Côtes du Roussillon', 'Maury', 'Muscat de Rivesaltes', 'Rivesaltes'] }
		],
		grapes: [],
		grapeShares: [
			{
				label: 'En rouge',
				shares: shares({ Syrah: 21, Grenache: 20, Carignan: 16, Merlot: 15, 'Cabernet Sauvignon': 9, Cinsault: 5, Mourvèdre: 3, Autres: 11 })
			},
			{ label: 'En blanc', shares: shares({ Chardonnay: 27, 'Sauvignon blanc': 16, 'Muscat à petits grains': 11, Autres: 46 }) }
		],
		source: 'La Gazette, p. 21 ; publications Di.Vinalisa, p. 20'
	},
	Loire: {
		soils: 'Du silex, cité à propos du Pinot noir.',
		production: [{ style: 'red', percent: 20 }, { style: 'white', percent: 47 }, { style: 'rose', percent: 24 }, { style: 'sparkling', percent: 9 }],
		vintages: [1983, 1984, 1988, 1990, 1995, 1998, 2007, 2009, 2010],
		appellationCount: 69,
		appellations: [
			{ area: 'Pays nantais', names: ['Muscadet', 'Coteaux d’Ancenis'] },
			{ area: 'Anjou et Saumur', names: ['Anjou', 'Bonnezeaux', 'Savennières', 'Coteaux du Layon', 'Saumur', 'Saumur-Champigny'] },
			{
				area: 'Touraine',
				names: ['Touraine', 'Vouvray', 'Montlouis-sur-Loire', 'Chinon', 'Bourgueil', 'Saint-Nicolas-de-Bourgueil', 'Cheverny', 'Cour-Cheverny', 'Jasnières', 'Coteaux du Loir']
			},
			{ area: 'Centre-Loire', names: ['Sancerre', 'Pouilly-Fumé', 'Menetou-Salon', 'Quincy', 'Reuilly', 'Coteaux du Giennois'] },
			{ area: 'Auvergne', names: ['Saint-Pourçain'] },
			{ area: 'Toute la région', names: ['Crémant de Loire'] }
		],
		grapes: [],
		grapeShares: [
			{ label: 'En rouge', shares: shares({ 'Cabernet franc': 46, Gamay: 25, Grolleau: 14, 'Cabernet Sauvignon': 6, Autres: 5 }) },
			{ label: 'En blanc', shares: shares({ 'Melon de Bourgogne': 37, 'Chenin blanc': 28, 'Sauvignon blanc': 18, 'Folle blanche': 8, Autres: 5 }) }
		],
		source: 'La Gazette, p. 17 ; publications Di.Vinalisa, p. 41 ; maquette, p. 22 à 26'
	},
	Provence: {
		production: [{ style: 'red', percent: 7 }, { style: 'white', percent: 4 }, { style: 'rose', percent: 89 }],
		vintages: [1983, 1984, 1988, 1990, 1995, 1998, 2007, 2009, 2010],
		appellationCount: 9,
		appellations: [
			{
				area: 'AOC sous-régionales',
				names: ['Coteaux d’Aix-en-Provence', 'Côtes de Provence Fréjus', 'Côtes de Provence La Londe', 'Côtes de Provence Sainte-Victoire']
			},
			{ area: 'AOC communales', names: ['Bandol', 'Palette', 'Cassis', 'Les Baux-de-Provence'] }
		],
		grapes: [],
		grapeShares: [
			{ label: 'En rouge', shares: shares({ Grenache: 41, Cinsault: 20, Syrah: 19, Carignan: 8, 'Cabernet Sauvignon': 6 }) },
			{ label: 'En blanc', shares: shares({ Vermentino: 60, 'Ugni blanc': 22, Sémillon: 6, Clairette: 5, Autres: 7 }) }
		],
		source: 'La Gazette, p. 23'
	},
	Rhône: {
		climate: 'Tempéré méditerranéen, avec des influences montagnardes et continentales.',
		soils: 'Calcaires et granitiques.',
		style: 'La Syrah y donne une robe intense. Au sud, les assemblages dominent.',
		stats: [
			{ kind: 'area', value: '70 365', label: 'hectares' },
			{ kind: 'growers', value: '> 5 000', label: 'producteurs' },
			{ kind: 'bottles', value: '372 M', label: 'bouteilles par an' },
			{ kind: 'organic', value: '10 %', label: 'en bio' },
			{ kind: 'export', value: '33 %', label: 'à l’export' }
		],
		production: [{ style: 'red', percent: 81 }, { style: 'white', percent: 6 }, { style: 'rose', percent: 13 }],
		vintages: [1961, 1979, 1985, 1989, 1990, 1995, 1998, 1999, 2000, 2001, 2004, 2005, 2009, 2010, 2015, 2016],
		appellationCount: 28,
		appellations: [
			{
				area: 'Rhône septentrional',
				names: ['Côte-Rôtie', 'Condrieu', 'Château-Grillet', 'Saint-Joseph', 'Saint-Péray', 'Hermitage', 'Crozes-Hermitage', 'Cornas'],
				note: '10 % de la production du Rhône.'
			},
			{
				area: 'Rhône méridional',
				names: [
					'Côtes-du-Rhône', 'Châteauneuf-du-Pape', 'Vacqueyras', 'Beaumes-de-Venise', 'Gigondas', 'Rasteau', 'Cairanne', 'Vinsobres',
					'Lirac', 'Tavel', 'Ventoux', 'Luberon', 'Costières de Nîmes', 'Côtes du Vivarais'
				],
				note: '90 % de la production du Rhône.'
			},
			{ area: 'Diois', names: ['Clairette de Die', 'Châtillon-en-Diois'] }
		],
		grapes: [
			{ area: 'Rhône septentrional', names: ['Syrah', 'Viognier', 'Marsanne', 'Roussanne'], note: 'Le Viognier règne à Condrieu, la Syrah sur les rouges.' },
			{
				area: 'Rhône méridional',
				names: ['Grenache', 'Syrah', 'Mourvèdre', 'Grenache blanc', 'Clairette', 'Bourboulenc', 'Roussanne', 'Viognier'],
				note: 'Des vins d’assemblage en majorité.'
			}
		],
		source: 'La Gazette, p. 19 ; publications Di.Vinalisa, p. 2 et 14 à 18'
	},
	Savoie: { appellations: [], grapes: [] },
	'Sud-Ouest': {
		production: [
			{ style: 'red', percent: 46 }, { style: 'white', percent: 32 }, { style: 'rose', percent: 13 },
			{ style: 'sweet', percent: 8 }, { style: 'sparkling', percent: 1 }
		],
		vintages: [1970, 1975, 1982, 1985, 1986, 1988, 1989, 1990, 1995, 1998, 2001, 2002, 2005, 2009, 2010, 2011, 2015],
		appellationCount: 29,
		appellations: [
			{ area: 'Bergerac', names: ['Bergerac', 'Pécharmant'] },
			{ area: 'Agen', names: ['Buzet'] },
			{ area: 'Marmande', names: ['Côtes du Marmandais'] },
			{ area: 'Cahors', names: ['Cahors'] },
			{ area: 'Aveyron', names: ['Marcillac'] },
			{ area: 'Toulouse', names: ['Fronton', 'Gaillac'] },
			{ area: 'Chalosse', names: ['Madiran', 'Pacherenc du Vic-Bilh', 'Tursan'] },
			{ area: 'Béarn', names: ['Jurançon'] },
			{ area: 'Pays basque', names: ['Irouléguy'] }
		],
		grapes: [
			{ area: 'En rouge', names: ['Tannat', 'Malbec'] },
			{ area: 'En blanc', names: ['Gros manseng', 'Petit manseng'] }
		],
		source: 'La Gazette, p. 20'
	}
};

export interface AppellationGroup {
	area?: string;
	note?: string;
	/** Les AOC que l'app connaît sans savoir les ranger dans une sous-région. */
	isOther: boolean;
	appellations: readonly { name: string; wines: readonly Wine[] }[];
	tastedCount: number;
	percent: number;
}

/** Toutes les AOC d'une région, par sous-région, avec celles que j'ai goûtées. */
export function appellationGroups(region: RegionName, wines: readonly Wine[]): AppellationGroup[] {
	const tasted = new Map<string, Wine[]>();
	const written = new Map<string, string>();
	for (const wine of winesOf(region, wines)) {
		// Une fiche peut porter « IGP » ou « Vin de France » dans le même champ : ce ne sont pas des AOC.
		if (!wine.appellation || wineLabel(wine)?.kind !== 'aoc') continue;
		const key = appellationKey(wine.appellation);
		tasted.set(key, [...(tasted.get(key) ?? []), wine]);
		if (!written.has(key)) written.set(key, wine.appellation.trim());
	}
	const seen = new Set<string>();
	const collect = (names: Iterable<string>) =>
		[...names].flatMap((name) => {
			const key = appellationKey(name);
			if (seen.has(key)) return [];
			seen.add(key);
			return [{ name, wines: tasted.get(key) ?? [] }];
		});
	const group = (appellations: AppellationGroup['appellations'], rest: Pick<AppellationGroup, 'area' | 'note' | 'isOther'>) => {
		const tastedCount = appellations.filter(({ wines }) => wines.length).length;
		return { ...rest, appellations, tastedCount, percent: Math.round((tastedCount / appellations.length) * 100) };
	};
	const named = regionGuides[region].appellations.map(({ area, names, note }) => group(collect(names), { area, note, isOther: false }));
	const others = collect([...terroirs[region].appellations, ...subRegions[region].flatMap(({ appellations }) => appellations), ...written.values()]);
	return others.length ? [...named, group(others, { area: named.length ? 'Autres appellations' : undefined, isOther: true })] : named;
}

export const regionSlug = (name: string) =>
	name.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z]+/gi, '-').toLowerCase();

export const findRegion = (slug: string) => regionNames.find((name) => regionSlug(name) === slug);

export const winesOf = (region: string, wines: readonly Wine[]) =>
	wines.filter((wine) => wine.region && normalizeRegion(wine.region) === region);

/** Nombre de vins goûtés par région. Une région jamais goûtée est absente. */
export function countTasted(wines: readonly Wine[]): ReadonlyMap<string, number> {
	const counts = new Map<string, number>();
	for (const { region } of wines) {
		if (!region) continue;
		const name = normalizeRegion(region);
		counts.set(name, (counts.get(name) ?? 0) + 1);
	}
	return counts;
}

/** Les arômes que j'ai notés dans mes vins d'une région. `id` absent : arôme écrit à la main. */
export function regionAromas(region: string, notes: readonly TastingNote[]) {
	const counts = new Map<string, { id?: string; label: string; count: number }>();
	const add = (key: string, aroma: { id?: string; label: string }) =>
		counts.set(key, { ...aroma, count: (counts.get(key)?.count ?? 0) + 1 });
	for (const note of notes) {
		if (normalizeRegion(note.identity.region) !== region) continue;
		for (const id of note.aromas) {
			const aroma = findAroma(id);
			if (aroma) add(id, { id, label: aroma.label });
		}
		for (const label of note.customAromas) add(`custom/${label}`, { label });
	}
	return [...counts.values()].sort((a, b) => b.count - a.count);
}
