import { regionNames, type RegionName } from './regions.ts';
import { subRegions } from './sub-regions.ts';
import { regionIgps, tableWine } from './wine-label.ts';
import type { WineColor } from './wine.ts';

/**
 * Les appellations et les cépages courants de chaque région, pour les proposer à la saisie.
 * Ce sont des suggestions : on peut toujours écrire autre chose.
 * Appellations recoupées avec « Vin français bénéficiant d'une AOC » (Wikipédia, décembre 2026).
 */
interface Terroir {
	appellations: readonly string[];
	grapes: Record<WineColor, readonly string[]>;
}

export const terroirs: Record<RegionName, Terroir> = {
	Alsace: {
		appellations: ['Alsace', 'Alsace Grand Cru', 'Crémant d’Alsace'],
		grapes: {
			red: ['Pinot noir'],
			white: ['Riesling', 'Gewurztraminer', 'Pinot gris', 'Pinot blanc', 'Sylvaner', 'Muscat', 'Auxerrois', 'Chasselas', 'Savagnin rose', 'Chardonnay']
		}
	},
	Bordelais: {
		appellations: [
			'Bordeaux', 'Bordeaux supérieur', 'Barsac', 'Blaye', 'Canon-fronsac', 'Côtes-de-blaye', 'Côtes-de-bordeaux', 'Côtes-de-bourg',
			'Crémant de Bordeaux', 'Entre-deux-mers', 'Fronsac', 'Graves', 'Haut-médoc', 'Lalande-de-pomerol', 'Listrac-médoc',
			'Loupiac', 'Lussac-saint-émilion', 'Margaux', 'Médoc', 'Montagne-saint-émilion', 'Moulis-en-médoc', 'Pauillac',
			'Pessac-léognan', 'Pomerol', 'Puisseguin-saint-émilion', 'Saint-émilion', 'Saint-émilion grand cru', 'Saint-estèphe',
			'Saint-georges-saint-émilion', 'Saint-julien', 'Sainte-croix-du-mont', 'Sauternes'
		],
		grapes: {
			red: ['Merlot', 'Cabernet Sauvignon', 'Cabernet franc', 'Petit verdot', 'Malbec', 'Carménère'],
			white: ['Sémillon', 'Sauvignon blanc', 'Muscadelle', 'Sauvignon gris', 'Colombard', 'Ugni blanc']
		}
	},
	Bourgogne: {
		appellations: [
			'Bourgogne', 'Bourgogne aligoté', 'Bourgogne Passe-tout-grains', 'Coteaux bourguignons', 'Crémant de Bourgogne', 'Aloxe-corton',
			'Auxey-duresses', 'Beaune', 'Bouzeron', 'Chablis', 'Chablis grand cru', 'Chambolle-musigny', 'Chassagne-montrachet', 'Corton',
			'Côte-de-beaune', 'Côte-de-nuits-villages', 'Fixin', 'Gevrey-chambertin', 'Givry', 'Irancy', 'Ladoix', 'Mâcon', 'Maranges', 'Marsannay',
			'Mercurey', 'Meursault', 'Montagny', 'Monthélie', 'Morey-saint-denis', 'Nuits-saint-georges', 'Pernand-vergelesses',
			'Petit-chablis', 'Pommard', 'Pouilly-fuissé', 'Pouilly-loché', 'Pouilly-vinzelles', 'Puligny-montrachet', 'Rully', 'Saint-aubin',
			'Saint-bris', 'Saint-romain', 'Saint-véran', 'Santenay', 'Savigny-lès-beaune', 'Viré-clessé', 'Volnay', 'Vosne-romanée', 'Vougeot',
			'Beaujolais', 'Beaujolais-villages', 'Brouilly', 'Chénas', 'Chiroubles', 'Côte-de-brouilly', 'Fleurie', 'Juliénas', 'Morgon',
			'Moulin-à-vent', 'Régnié', 'Saint-amour'
		],
		grapes: { red: ['Pinot noir', 'Gamay', 'César'], white: ['Chardonnay', 'Aligoté', 'Sauvignon blanc', 'Pinot blanc', 'Sacy'] }
	},
	Champagne: {
		appellations: ['Champagne', 'Coteaux champenois', 'Rosé des Riceys'],
		grapes: { red: ['Pinot noir', 'Meunier'], white: ['Chardonnay', 'Arbane', 'Petit meslier', 'Pinot blanc', 'Pinot gris'] }
	},
	Corse: {
		appellations: ['Vin de Corse', 'Ajaccio', 'Muscat du Cap Corse', 'Patrimonio'],
		grapes: { red: ['Nielluccio', 'Sciaccarello', 'Grenache'], white: ['Vermentino', 'Bianco gentile', 'Muscat à petits grains'] }
	},
	Jura: {
		appellations: ['Arbois', 'Château-chalon', 'Côtes-du-jura', 'Crémant du Jura', 'L’Étoile', 'Macvin du Jura'],
		grapes: { red: ['Poulsard', 'Trousseau', 'Pinot noir'], white: ['Chardonnay', 'Savagnin'] }
	},
	'Languedoc-Roussillon': {
		appellations: [
			'Languedoc', 'Banyuls', 'Banyuls grand cru', 'Cabardès', 'Clairette du Languedoc', 'Collioure', 'Corbières', 'Corbières-boutenac',
			'Côtes-du-roussillon', 'Côtes-du-roussillon-villages', 'Crémant de Limoux', 'Faugères', 'Fitou', 'La Clape', 'Limoux', 'Malepère', 'Maury',
			'Minervois', 'Minervois-la-livinière', 'Muscat de Frontignan', 'Muscat de Lunel', 'Muscat de Mireval', 'Muscat de Rivesaltes',
			'Pic-saint-loup', 'Picpoul-de-pinet', 'Rivesaltes', 'Saint-chinian', 'Terrasses-du-larzac'
		],
		grapes: {
			red: ['Syrah', 'Grenache', 'Carignan', 'Mourvèdre', 'Cinsault', 'Merlot', 'Cabernet Sauvignon', 'Cabernet franc'],
			white: ['Piquepoul', 'Grenache blanc', 'Bourboulenc', 'Clairette', 'Roussanne', 'Marsanne', 'Vermentino', 'Mauzac', 'Chardonnay', 'Muscat à petits grains', 'Macabeu', 'Viognier']
		}
	},
	Loire: {
		appellations: [
			'Anjou', 'Anjou-villages', 'Bonnezeaux', 'Bourgueil', 'Cabernet d’Anjou', 'Cheverny', 'Chinon', 'Coteaux-de-l’aubance', 'Coteaux-du-giennois',
			'Coteaux-du-layon', 'Coteaux-du-loir', 'Coteaux-du-vendômois', 'Cour-cheverny', 'Crémant de Loire', 'Fiefs-vendéens', 'Gros-plant-du-pays-nantais',
			'Jasnières', 'Menetou-salon', 'Montlouis-sur-loire', 'Muscadet', 'Muscadet-sèvre-et-maine', 'Orléans', 'Pouilly-fumé', 'Pouilly-sur-loire',
			'Quarts-de-chaume', 'Quincy', 'Reuilly', 'Rosé de Loire', 'Saint-nicolas-de-bourgueil', 'Saint-pourçain', 'Sancerre', 'Saumur', 'Saumur-champigny',
			'Savennières', 'Touraine', 'Valençay', 'Vouvray'
		],
		grapes: {
			red: ['Cabernet franc', 'Gamay', 'Pinot noir', 'Grolleau', 'Malbec', 'Pineau d’Aunis', 'Cabernet Sauvignon'],
			white: ['Chenin blanc', 'Sauvignon blanc', 'Melon de Bourgogne', 'Chardonnay', 'Romorantin', 'Folle blanche']
		}
	},
	Provence: {
		appellations: [
			'Côtes-de-provence', 'Bandol', 'Bellet', 'Cassis', 'Coteaux-d’aix-en-provence', 'Coteaux-varois-en-provence', 'Les Baux-de-provence', 'Palette', 'Pierrevert'
		],
		grapes: {
			red: ['Grenache', 'Mourvèdre', 'Cinsault', 'Syrah', 'Tibouren', 'Carignan', 'Cabernet Sauvignon', 'Counoise'],
			white: ['Rolle', 'Clairette', 'Ugni blanc', 'Bourboulenc', 'Sémillon', 'Marsanne']
		}
	},
	Rhône: {
		appellations: [
			'Côtes-du-rhône', 'Côtes-du-rhône villages', 'Beaumes-de-venise', 'Cairanne', 'Château-grillet', 'Châteauneuf-du-pape', 'Clairette de Die',
			'Condrieu', 'Cornas', 'Costières-de-nîmes', 'Côte-rôtie', 'Crémant de Die', 'Crozes-hermitage', 'Duché-d’uzès', 'Gigondas', 'Grignan-les-adhémar',
			'Hermitage', 'Lirac', 'Luberon', 'Muscat de Beaumes-de-Venise', 'Rasteau', 'Saint-joseph', 'Saint-péray', 'Tavel', 'Vacqueyras', 'Ventoux', 'Vinsobres'
		],
		grapes: {
			red: ['Syrah', 'Grenache', 'Mourvèdre', 'Cinsault', 'Carignan', 'Counoise'],
			white: ['Viognier', 'Marsanne', 'Roussanne', 'Grenache blanc', 'Clairette', 'Bourboulenc', 'Muscat à petits grains']
		}
	},
	Savoie: {
		appellations: ['Vin de Savoie', 'Bugey', 'Crémant de Savoie', 'Roussette de Savoie', 'Roussette du Bugey', 'Seyssel'],
		grapes: {
			red: ['Mondeuse', 'Gamay', 'Pinot noir', 'Persan'],
			white: ['Jacquère', 'Altesse', 'Roussanne', 'Chasselas', 'Gringet', 'Chardonnay', 'Molette']
		}
	},
	'Sud-Ouest': {
		appellations: [
			'Bergerac', 'Béarn', 'Brulhois', 'Buzet', 'Cahors', 'Côtes-de-bergerac', 'Côtes-de-duras', 'Côtes-du-marmandais', 'Fronton', 'Gaillac', 'Irouléguy',
			'Jurançon', 'Madiran', 'Marcillac', 'Monbazillac', 'Montravel', 'Pacherenc-du-vic-bilh', 'Pécharmant', 'Rosette', 'Saint-mont', 'Saint-sardos', 'Saussignac', 'Tursan'
		],
		grapes: {
			red: ['Malbec', 'Tannat', 'Merlot', 'Cabernet franc', 'Cabernet Sauvignon', 'Négrette', 'Fer servadou', 'Duras'],
			white: ['Petit manseng', 'Gros manseng', 'Sauvignon blanc', 'Sémillon', 'Muscadelle', 'Mauzac', 'Len de l’el', 'Courbu', 'Arrufiac', 'Colombard']
		}
	}
};

export interface SuggestionGroup {
	label: string;
	options: readonly string[];
}

const knownTerroir = (region: string): Terroir | undefined => terroirs[region as RegionName];

/** Les appellations courantes d'abord, puis les autres AOC de la carte. */
function knownAppellations(region: RegionName) {
	const plain = (name: string) => name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
	const common = terroirs[region].appellations;
	const seen = new Set(common.map(plain));
	return [...common, ...subRegions[region].flatMap(({ appellations }) => appellations.filter((name) => !seen.has(plain(name))))];
}

export function suggestAppellations(region: string): SuggestionGroup[] {
	const terroir = knownTerroir(region);
	const others = (igps: readonly string[]) => ({ label: 'IGP et Vin de France', options: [tableWine, ...igps.map((name) => `IGP ${name}`)] });
	if (terroir) return [{ label: region, options: knownAppellations(region as RegionName) }, others(regionIgps[region as RegionName])];
	return [
		...regionNames.map((label) => ({ label, options: knownAppellations(label) })),
		others(Object.values(regionIgps).flat())
	];
}

/** Les bulles blanches peuvent naître de raisins noirs : un blanc de noirs est un champagne ou un crémant. */
const isSparkling = (region: string, appellation: string) =>
	appellation ? /^(champagne$|crémant)/i.test(appellation) : region === 'Champagne';

/**
 * Les cépages de la région, ceux de la couleur du vin d'abord.
 * Un vin d'un seul cépage n'a que les siens, sauf un effervescent blanc. Un assemblage peut mêler les deux.
 */
export function suggestGrapes(
	region: string,
	color: WineColor,
	{ appellation = '', isSingle = false }: { appellation?: string; isSingle?: boolean } = {}
): SuggestionGroup[] {
	const terroir = knownTerroir(region);
	const chosen = terroir ? [terroir] : Object.values(terroirs);
	const labels: Record<WineColor, string> = { red: 'Raisins noirs', white: 'Raisins blancs' };
	const order: WineColor[] = color === 'red' ? ['red', 'white'] : ['white', 'red'];
	const isOneColor = isSingle && !(color === 'white' && isSparkling(region, appellation));
	return order.slice(0, isOneColor ? 1 : 2).map((shade) => ({
		label: labels[shade],
		options: [...new Set(chosen.flatMap(({ grapes }) => grapes[shade]))]
	}));
}

export const isKnownAppellation = (name: string, region: string) =>
	suggestAppellations(region).some(({ options }) => options.includes(name));
