import { findAroma } from './aromas.ts';
import { normalizeRegion } from './collection.ts';
import { regionNames, type RegionName } from './regions.ts';
import type { TastingNote } from './tasting-note.ts';
import type { Wine, WineColor } from './wine.ts';

export interface Share {
	name: string;
	percent: number;
}
export interface RegionGuide {
	/** L'ambiance de la page. */
	mood: WineColor;
	/** Ce qui la distingue, en une phrase. */
	summary: string;
	facts: readonly { label: string; text: string }[];
	stats?: readonly { value: string; label: string }[];
	production?: readonly Share[];
	vintages?: readonly number[];
	appellations: readonly { area?: string; names: readonly string[]; note?: string }[];
	appellationShares?: readonly Share[];
	grapes: readonly { area?: string; names: readonly string[]; note?: string }[];
	grapeShares?: readonly Share[];
	source: string;
}

/** Contenus des publications Di.Vinalisa, repris tels que publiés. On n'y ajoute aucun fait. */
export const regionGuides: Partial<Record<RegionName, RegionGuide>> = {
	Alsace: {
		mood: 'white',
		summary: 'Un climat sec et ensoleillé, à l’abri des Vosges.',
		facts: [
			{ label: 'Climat', text: 'Semi-continental, sec et ensoleillé grâce à la protection des Vosges.' },
			{ label: 'Sols', text: 'Une grande diversité : granite, calcaire, schiste, grès et argile.' },
			{ label: 'Sur l’étiquette', text: 'Le cépage y est indiqué bien plus souvent que dans les autres régions françaises.' }
		],
		stats: [
			{ value: '15 500', label: 'hectares' },
			{ value: '4 500', label: 'producteurs' },
			{ value: '150 M', label: 'de bouteilles par an' },
			{ value: '20 %', label: 'du vignoble en bio' },
			{ value: '42 %', label: 'de la production exportée' }
		],
		production: [{ name: 'Blanc', percent: 70 }, { name: 'Effervescent', percent: 20 }, { name: 'Rouge', percent: 10 }],
		vintages: [1983, 1985, 1986, 1989, 1990, 1995, 1996, 1999, 2005, 2007, 2008, 2012],
		appellations: [
			{ names: ['Alsace'], note: 'Parfois complétée par une commune ou un lieu-dit.' },
			{ names: ['Alsace Grand Cru'], note: '51 grands crus.' },
			{ names: ['Crémant d’Alsace'] }
		],
		appellationShares: [{ name: 'Alsace', percent: 71 }, { name: 'Crémant d’Alsace', percent: 25 }, { name: 'Alsace Grand Cru', percent: 4 }],
		grapes: [],
		grapeShares: [
			{ name: 'Pinot blanc', percent: 24 }, { name: 'Riesling', percent: 21 }, { name: 'Gewurztraminer', percent: 16 },
			{ name: 'Pinot gris', percent: 14 }, { name: 'Sylvaner', percent: 10 }, { name: 'Pinot noir', percent: 10 }, { name: 'Autres', percent: 3 }
		],
		source: 'Publications Di.Vinalisa, p. 28 à 32'
	},
	Bordelais: {
		mood: 'red',
		summary: 'Le pays des Graves et de Sauternes.',
		facts: [],
		appellations: [{ names: ['Graves', 'Sauternes'] }],
		grapes: [{ names: ['Merlot', 'Cabernet', 'Sémillon', 'Sauvignon blanc'] }],
		source: 'Publications Di.Vinalisa, exemples régionaux'
	},
	Bourgogne: {
		mood: 'red',
		summary: 'Chardonnay et Pinot noir, sur des sols calcaro-marneux.',
		facts: [
			{ label: 'Sols', text: 'Calcaro-marneux.' },
			{ label: 'Dans le verre', text: 'Le Pinot noir de Bourgogne illustre une robe claire.' }
		],
		appellations: [{ names: ['Chablis'], note: 'L’exemple cité dans la fiche Chardonnay.' }],
		grapes: [{ names: ['Chardonnay', 'Pinot noir'] }],
		source: 'Publications Di.Vinalisa, fiches cépages'
	},
	Champagne: {
		mood: 'white',
		summary: 'Des sols crayeux, des assemblages et des blancs de noirs.',
		facts: [
			{ label: 'Sols', text: 'Crayeux.' },
			{ label: 'Style', text: 'Le Pinot noir y donne des blancs de noirs et entre dans les assemblages.' }
		],
		appellations: [{ names: ['Champagne'] }],
		grapes: [{ names: ['Chardonnay', 'Pinot noir'] }],
		source: 'Publications Di.Vinalisa, fiches cépages'
	},
	Jura: {
		mood: 'white',
		summary: 'La terre du Savagnin et du vin jaune.',
		facts: [{ label: 'Style', text: 'Le Savagnin est associé au vin jaune.' }],
		appellations: [],
		grapes: [{ names: ['Savagnin', 'Chardonnay', 'Pinot noir'] }],
		source: 'Publications Di.Vinalisa, fiches cépages'
	},
	'Languedoc-Roussillon': {
		mood: 'red',
		summary: 'Des sols calcaires, de Banyuls à Maury.',
		facts: [{ label: 'Sols', text: 'Les sols calcaires sont cités à propos du Chardonnay.' }],
		appellations: [{ names: ['Banyuls', 'Maury'] }],
		grapes: [{ names: ['Carignan', 'Grenache', 'Chardonnay', 'Pinot noir'] }],
		source: 'Publications Di.Vinalisa, exemples régionaux'
	},
	Loire: {
		mood: 'white',
		summary: 'Quatre secteurs, du pays nantais au Centre-Loire.',
		facts: [
			{ label: 'Pays nantais', text: 'Le Melon de Bourgogne y est associé au Muscadet.' },
			{ label: 'Chinon et Saumur', text: 'Le Cabernet franc y est notamment cité.' }
		],
		stats: [{ value: '69', label: 'AOC' }],
		appellations: [
			{ area: 'Pays nantais', names: ['Muscadet', 'Coteaux d’Ancenis'] },
			{ area: 'Anjou et Saumur', names: ['Anjou', 'Savennières', 'Coteaux du Layon', 'Saumur', 'Saumur-Champigny'] },
			{
				area: 'Touraine',
				names: ['Touraine', 'Vouvray', 'Montlouis-sur-Loire', 'Chinon', 'Bourgueil', 'Saint-Nicolas-de-Bourgueil', 'Cheverny', 'Cour-Cheverny', 'Jasnières', 'Coteaux du Loir']
			},
			{ area: 'Centre-Loire', names: ['Sancerre', 'Pouilly-Fumé', 'Menetou-Salon', 'Quincy', 'Reuilly', 'Coteaux du Giennois'] },
			{ area: 'Toute la région', names: ['Crémant de Loire'] }
		],
		grapes: [
			{ area: 'En rouge', names: ['Cabernet franc', 'Gamay', 'Grolleau', 'Pinot noir'] },
			{ area: 'En blanc', names: ['Melon de Bourgogne', 'Chenin blanc', 'Sauvignon blanc', 'Folle blanche', 'Chardonnay'] }
		],
		source: 'Publications Di.Vinalisa et maquette, p. 22 à 26'
	},
	Provence: {
		mood: 'red',
		summary: 'Bandol, Mourvèdre et Grenache.',
		facts: [],
		appellations: [{ names: ['Bandol'] }],
		grapes: [{ names: ['Mourvèdre', 'Grenache'] }],
		source: 'Maquette Di.Vinalisa, p. 7'
	},
	Rhône: {
		mood: 'red',
		summary: 'Au nord la Syrah, au sud les assemblages.',
		facts: [
			{ label: 'Climat', text: 'Tempéré méditerranéen, avec des influences montagnardes et continentales.' },
			{ label: 'Sols', text: 'Calcaires et granitiques.' },
			{ label: 'Dans le verre', text: 'Une robe intense avec la Syrah.' }
		],
		stats: [
			{ value: '28', label: 'AOC' },
			{ value: '70 365', label: 'hectares' },
			{ value: '> 5 000', label: 'producteurs' },
			{ value: '372 M', label: 'de bouteilles par an' },
			{ value: '10 %', label: 'en bio' },
			{ value: '33 %', label: 'à l’export' }
		],
		production: [{ name: 'Rhône méridional', percent: 90 }, { name: 'Rhône septentrional', percent: 10 }],
		vintages: [1961, 1979, 1985, 1989, 1990, 1995, 1998, 1999, 2000, 2001, 2004, 2005, 2009, 2010, 2015, 2016],
		appellations: [
			{
				area: 'Rhône septentrional',
				names: ['Côte-Rôtie', 'Condrieu', 'Château-Grillet', 'Saint-Joseph', 'Saint-Péray', 'Hermitage', 'Crozes-Hermitage', 'Cornas']
			},
			{
				area: 'Rhône méridional',
				names: [
					'Châteauneuf-du-Pape', 'Vacqueyras', 'Beaumes-de-Venise', 'Côtes du Vivarais', 'Costières de Nîmes', 'Ventoux', 'Gigondas',
					'Rasteau', 'Vinsobres', 'Cairanne', 'Lirac', 'Tavel', 'Luberon'
				]
			},
			{ area: 'Diois', names: ['Châtillon-en-Diois', 'Clairette de Die'] }
		],
		grapes: [
			{ area: 'Rhône septentrional', names: ['Syrah', 'Viognier', 'Marsanne', 'Roussanne'], note: 'Le Viognier notamment à Condrieu.' },
			{
				area: 'Rhône méridional',
				names: ['Grenache', 'Syrah', 'Mourvèdre', 'Grenache blanc', 'Clairette', 'Bourboulenc', 'Roussanne', 'Viognier'],
				note: 'Les assemblages sont majoritaires.'
			}
		],
		source: 'Publications Di.Vinalisa, p. 14 à 18'
	},
	'Sud-Ouest': {
		mood: 'red',
		summary: 'Cahors et son Malbec, Madiran et son Tannat.',
		facts: [
			{ label: 'Cahors', text: 'Associé au Malbec.' },
			{ label: 'Madiran', text: 'Associé au Tannat.' }
		],
		appellations: [{ names: ['Cahors', 'Madiran', 'Monbazillac', 'Jurançon'] }],
		grapes: [{ names: ['Malbec', 'Tannat'] }],
		source: 'Publications Di.Vinalisa, exemples régionaux'
	}
};

export const isDocumented = (name: RegionName) => name in regionGuides;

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
