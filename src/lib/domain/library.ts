import type { Universe } from '../design/universes.ts';
import type { RobeHue, Scale } from './robe.ts';
import type { WineColor } from './wine.ts';

/** L'expérience propre à une fiche, en plus de son texte. */
export type SheetExhibit =
	| 'robe' | 'hues-red' | 'hues-white' | 'aromas' | 'palate' | 'winemaking' | 'hierarchy' | 'bottle' | 'corks' | 'map'
	| 'vineyard' | 'production' | 'ranking' | 'timeline' | 'anecdotes' | 'shop';

export interface Sheet {
	slug: string;
	title: string;
	lead: string;
	paragraphs: readonly string[];
	/** La phrase à garder en tête. */
	takeaway?: string;
	source: string;
	exhibit?: SheetExhibit;
}
export interface Section {
	slug: string;
	title: string;
	subtitle: string;
	/** Sa catégorie dans la charte, qui décide de la couleur de ses pages. */
	universe: Universe;
	sheets: readonly Sheet[];
}

/** La bibliothèque éditoriale, d'après les infographies Di.Vinalisa et la Gazette. */
export const sections: readonly Section[] = [
	{
		slug: 'apprendre',
		title: 'Apprendre',
		subtitle: 'notions et théorie',
		universe: 'learn',
		sheets: [
			{
				slug: 'cepage', title: 'Cépage', lead: 'La variété de vigne.',
				paragraphs: [
					'Le cépage est la variété de vigne cultivée. Il donne au raisin, donc au vin, ses saveurs et ses arômes.',
					'Un même cépage pousse dans plusieurs régions. Son expression change avec le climat, le sol et la vinification.'
				],
				takeaway: 'Le Chablis est une AOC de Bourgogne. Le Chardonnay est le cépage avec lequel on le fait.',
				source: 'La Gazette, p. 6 ; publications Di.Vinalisa, p. 8 et 9'
			},
			{
				slug: 'region-viticole', title: 'Région viticole', lead: 'Le territoire où poussent les vignes.', exhibit: 'map',
				paragraphs: ['Une zone où la culture de la vigne est développée et réputée. Chacune a son climat, ses sols et ses cépages.'],
				takeaway: 'La Bourgogne pour ses Pinot noir et Chardonnay, le Bordelais pour ses assemblages de Merlot et de Cabernet Sauvignon.',
				source: 'La Gazette, p. 5 et 6'
			},
			{
				slug: 'domaine', title: 'Domaine', lead: 'L’exploitation du producteur.',
				paragraphs: [
					'Le lieu où le raisin est cultivé, récolté et souvent vinifié : l’ensemble des parcelles d’un producteur.',
					'Selon l’emplacement de ses parcelles, un domaine peut produire des vins sous plusieurs appellations.'
				],
				takeaway: 'En Bourgogne, un même domaine peut proposer un Chablis et un Bourgogne.',
				source: 'La Gazette, p. 6'
			},
			{
				slug: 'aoc', title: 'AOC', lead: 'L’origine et les règles de production.', exhibit: 'hierarchy',
				paragraphs: [
					'L’appellation d’origine contrôlée garantit l’origine d’un produit et le respect de règles strictes : cépages, modes de culture, densité, taille, rendement, richesse des raisins.'
				],
				takeaway: 'L’AOC existe aussi pour d’autres produits, comme le fromage.',
				source: 'La Gazette, p. 7 ; publications Di.Vinalisa, p. 37 à 40'
			},
			{
				slug: 'cru', title: 'Cru', lead: 'Un terroir très précis.',
				paragraphs: [
					'Un cru est une parcelle, ou un climat, reconnue pour sa qualité exceptionnelle au sein d’une commune ou d’une AOC.',
					'Un Premier Cru vient d’une parcelle de grande qualité, juste en dessous du Grand Cru. Le Grand Cru est le sommet de la hiérarchie.'
				],
				takeaway: 'Sol, climat, exposition et savoir-faire : un cru réunit les quatre.',
				source: 'La Gazette, p. 7'
			},
			{
				slug: 'vinification', title: 'Vinification', lead: 'Du raisin au vin.', exhibit: 'winemaking',
				paragraphs: ['Le processus de fabrication du vin, de la récolte du raisin à la mise en bouteille.'],
				takeaway: 'Le rouge fermente avec les peaux. Le blanc en est séparé avant.',
				source: 'Publications Di.Vinalisa, p. 21 à 24'
			},
			{
				slug: 'bouteille', title: 'La bouteille', lead: 'De la bague au fond, du Piccolo au Nabuchodonosor.', exhibit: 'bottle',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 26 et 43 à 45'
			},
			{
				slug: 'bouchon', title: 'Le bouchon', lead: 'Quatre façons de fermer une bouteille.', exhibit: 'corks',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 48'
			},
			{
				slug: 'vignoble-francais', title: 'Le vignoble français', lead: 'Dix régions en quelques chiffres.', exhibit: 'vineyard',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 3 et 4'
			},
			{
				slug: 'production-francaise', title: 'La production française', lead: 'Ce que deviennent les vins.', exhibit: 'production',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 5'
			}
		]
	},
	{
		slug: 'deguster',
		title: 'Déguster',
		subtitle: 'robe, nez et bouche',
		universe: 'taste',
		sheets: [
			{
				slug: 'observer-la-robe', title: 'Observer la robe', lead: 'Teinte, intensité, limpidité et larmes.', exhibit: 'robe',
				paragraphs: [],
				takeaway: 'Le Pinot noir de Bourgogne a une robe claire. La Syrah du Rhône, une robe intense.',
				source: 'Publications Di.Vinalisa, p. 2'
			},
			{
				slug: 'robe-des-rouges', title: 'La robe des rouges', lead: 'Du pourpre au tuilé.', exhibit: 'hues-red',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 12 ; La Gazette, p. 13'
			},
			{
				slug: 'robe-des-blancs', title: 'La robe des blancs', lead: 'De l’argenté à l’ambré.', exhibit: 'hues-white',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 34 ; La Gazette, p. 12'
			},
			{
				slug: 'nez-et-aromes', title: 'Le nez et les arômes', lead: 'Reconnaître les familles aromatiques.', exhibit: 'aromas',
				paragraphs: ['Sens le vin sans le faire tourner, puis après une légère rotation.'],
				takeaway: 'Dis d’abord « fruits rouges », puis « cerise » si tu la reconnais.',
				source: 'La Gazette, p. 8 et 9'
			},
			{
				slug: 'bouche-et-longueur', title: 'La bouche et la longueur', lead: 'Décrire la structure et la finale.', exhibit: 'palate',
				paragraphs: ['La longueur est le temps pendant lequel les arômes restent perceptibles après avoir avalé ou recraché.'],
				source: 'La Gazette, p. 8 et 9'
			}
		]
	},
	{
		slug: 'boire',
		title: 'Boire',
		subtitle: 'reco et découvertes',
		universe: 'drink',
		sheets: [
			{
				slug: 'julhes-saint-martin', title: 'Julhès Saint-Martin', lead: 'Le caviste des trois dégustations.', exhibit: 'shop',
				paragraphs: [],
				source: 'Carnets de dégustation n° 1 à 3'
			}
		]
	},
	{
		slug: 'fun-facts',
		title: 'Fun Facts',
		subtitle: 'anecdotes et infos insolites',
		universe: 'curiosity',
		sheets: [
			{
				slug: 'anecdotes', title: 'À raconter', lead: 'Anecdotes et savoir inutile.', exhibit: 'anecdotes',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, Anecdotes et Savoir inutile'
			},
			{
				slug: 'cepages-les-plus-plantes', title: 'Les dix premiers cépages', lead: 'En France et dans le monde.', exhibit: 'ranking',
				paragraphs: [],
				takeaway: 'Treize cépages couvrent 35 % des surfaces plantées dans le monde.',
				source: 'Publications Di.Vinalisa, p. 10, 11 et 46'
			},
			{
				slug: 'dates-cles', title: 'Les dates clés', lead: 'Cinq mille ans de vigne.', exhibit: 'timeline',
				paragraphs: [],
				source: 'Publications Di.Vinalisa, p. 6'
			}
		]
	}
];

export const sheets: readonly Sheet[] = sections.flatMap((section) => section.sheets);
export const findSheet = (slug: string) => sheets.find((sheet) => sheet.slug === slug);
export const findSection = (slug: string) => sections.find((section) => section.slug === slug);
/** La fiche suivante de la même rubrique. */
export function nextSheet(slug: string): Sheet | undefined {
	const siblings = sections.find((section) => section.sheets.some((sheet) => sheet.slug === slug))?.sheets ?? [];
	return siblings[siblings.findIndex((sheet) => sheet.slug === slug) + 1];
}

export const hueNotes: Record<RobeHue, { age: string; examples: readonly string[] }> = {
	pourpre: { age: '1 à 2 ans', examples: ['Cahors (Malbec)', 'Rhône nord (Syrah)', 'Madiran (Tannat)', 'Languedoc (jeunes Carignan, Grenache)'] },
	grenat: { age: '3 à 5 ans', examples: ['Bordeaux (Cabernet, Merlot)', 'Rhône sud (Grenache, Mourvèdre)', 'Languedoc (vins de garde)'] },
	rubis: { age: '8 à 15 ans', examples: ['Bourgogne (Pinot noir)', 'Loire (Chinon, Saumur)', 'Beaujolais (Gamay)'] },
	tuile: { age: 'plus de 15 ans', examples: ['Bordeaux (vieux grands crus)', 'Roussillon (Banyuls, Maury)'] },
	argente: { age: '1 à 2 ans', examples: ['Muscadet (Melon de Bourgogne)', 'Chablis (Chardonnay)', 'Alsace (Riesling)', 'Coteaux de Loire (Sauvignon blanc)'] },
	'jaune-pale': { age: '3 à 5 ans', examples: ['Bourgogne blanc (Chardonnay)', 'Bordeaux blanc sec (Sémillon, Sauvignon)', 'Alsace (Pinot blanc, Sylvaner)'] },
	'jaune-or': { age: '8 à 15 ans', examples: ['Graves (Sémillon)', 'Jura (Savagnin)', 'Loire (vieux Vouvray, Montlouis)'] },
	ambre: { age: 'plus de 15 ans', examples: ['Sauternes, Monbazillac', 'Vin jaune du Jura'] }
};

export interface GrapeProfile {
	color: WineColor;
	lead: string;
	/** Sa place parmi les cépages les plus plantés. */
	rank: string;
	soils: readonly string[];
	traits: readonly { label: string; value: Scale }[];
	/** Régions citées, à montrer sur la carte. */
	regions: readonly string[];
	/** Ce que le climat change, du plus frais au plus chaud. */
	climates: readonly { label: string; style?: string; aromas: readonly { label: string; image: string }[] }[];
}
const at = (name: string) => `/aromas/${name}.png`;

export const grapeProfiles: Record<string, GrapeProfile> = {
	Chardonnay: {
		color: 'white',
		lead: 'Il s’adapte à de nombreux climats et sols, et donne des vins très différents.',
		rank: '5e cépage le plus cultivé, au monde comme en France',
		soils: ['Calcaro-marneux en Bourgogne', 'Crayeux en Champagne', 'Calcaire dans le Languedoc'],
		traits: [{ label: 'Acidité', value: 4 }, { label: 'Alcool', value: 4 }, { label: 'Fruit', value: 4 }],
		regions: ['Bourgogne', 'Champagne', 'Jura', 'Languedoc-Roussillon'],
		climates: [
			{
				label: 'Climat frais',
				aromas: [
					{ label: 'Citron', image: at('citron') }, { label: 'Pomme verte', image: at('pomme-verte') },
					{ label: 'Fleurs blanches', image: at('fleurs-blanches') }, { label: 'Notes iodées', image: at('huitre') }
				]
			},
			{
				label: 'Climat tempéré', style: 'Des vins tendus, frais, minéraux.',
				aromas: [
					{ label: 'Poire', image: at('poire') }, { label: 'Pêche', image: at('peche') }, { label: 'Noisette', image: at('noisette') },
					{ label: 'Beurre', image: at('beurre') }, { label: 'Miel', image: at('miel') }, { label: 'Brioche', image: at('brioche') }
				]
			},
			{
				label: 'Climat chaud', style: 'Des vins plus riches, plus ronds.',
				aromas: [
					{ label: 'Ananas', image: at('ananas') }, { label: 'Melon', image: at('melon') },
					{ label: 'Mangue', image: at('mangue') }, { label: 'Vanille', image: at('vanille') }
				]
			}
		]
	},
	'Pinot noir': {
		color: 'red',
		lead: 'De grands rouges en Bourgogne, des blancs de noirs et des assemblages en Champagne.',
		rank: '9e cépage le plus cultivé en France',
		soils: ['Calcaro-marneux en Bourgogne', 'Crayeux en Champagne', 'Silex en Loire'],
		traits: [{ label: 'Acidité', value: 5 }, { label: 'Alcool', value: 3 }, { label: 'Fruit', value: 4 }, { label: 'Tanins', value: 2 }],
		regions: ['Bourgogne', 'Champagne', 'Alsace', 'Loire', 'Jura', 'Languedoc-Roussillon'],
		climates: [
			{
				label: 'Climat frais', style: 'Des vins fins, sur les fruits rouges frais.',
				aromas: [
					{ label: 'Framboise, fraise, cerise', image: at('fruits-rouges') }, { label: 'Violette', image: at('violette') },
					{ label: 'Champignon, truffe', image: at('champignon') }
				]
			},
			{
				label: 'Climat tempéré', style: 'Des rouges légers, frais, gourmands.',
				aromas: [
					{ label: 'Framboise, fraise, cerise', image: at('fruits-rouges') }, { label: 'Rose', image: at('rose') },
					{ label: 'Cassis', image: at('fruits-noirs') }
				]
			},
			{
				label: 'Climat chaud',
				aromas: [
					{ label: 'Cerise noire, mûre, prune', image: at('fruits-noirs') }, { label: 'Boisé', image: at('boise') }
				]
			}
		]
	}
};

export type WineStyle = 'red' | 'white' | 'rose';
export interface WinemakingStep {
	title: string;
	text: string;
	/** Force de la couleur du jus à cette étape. Absente : le raisin n'a pas encore donné de jus. */
	intensity?: Scale;
}
const harvest: WinemakingStep = { title: 'Vendange et tri', text: 'On récolte le raisin et on ne garde que les bonnes baies.' };
/** Les étapes communes, une fois le vin à sa couleur. */
const ending = (intensity: Scale): readonly WinemakingStep[] => [
	{
		title: 'Élevage',
		text: 'Des bactéries transforment l’acide malique en acide lactique : c’est la fermentation malolactique. Le soutirage sépare ensuite le vin de ses dépôts.',
		intensity
	},
	{ title: 'Collage et filtration', text: 'On agglomère les particules instables, puis le vin passe à travers un filtre.', intensity },
	{ title: 'Mise en bouteille', text: 'Le vin quitte la cave.', intensity }
];
export const winemaking: Record<WineStyle, { hue: RobeHue; steps: readonly WinemakingStep[] }> = {
	red: {
		hue: 'grenat',
		steps: [
			harvest,
			{ title: 'Foulage', text: 'Les baies éclatent. Le jus se libère et reste au contact des peaux.', intensity: 1 },
			{ title: 'Cuvaison', text: 'Le jus macère et fermente avec les peaux, qui lui donnent sa couleur. On les mélange par pigeage ou remontage.', intensity: 4 },
			{ title: 'Pressurage ou écoulage', text: 'On sépare le vin de goutte du marc, puis on presse le marc.', intensity: 5 },
			...ending(5)
		]
	},
	white: {
		hue: 'jaune-pale',
		steps: [
			harvest,
			{ title: 'Pressurage rapide', text: 'On presse les grappes entières, vite, pour que la peau ne colore pas le jus.', intensity: 3 },
			{ title: 'Débourbage', text: 'Entre 5 et 10 °C pendant 12 à 24 heures, les particules solides sont éliminées.', intensity: 3 },
			{ title: 'Fermentation', text: 'Les levures transforment les sucres en éthanol et en gaz carbonique.', intensity: 4 },
			...ending(4)
		]
	},
	rose: {
		hue: 'rubis',
		steps: [
			harvest,
			{ title: 'Foulage', text: 'Les baies éclatent, le jus touche les peaux.', intensity: 1 },
			{ title: 'Pressurage ou saignée', text: 'Soit un pressurage lent, soit quelques heures de macération avant de prélever le jus.', intensity: 1 },
			{ title: 'Fermentation', text: 'Le jus, déjà rosé, fermente sans les peaux.', intensity: 1 },
			...ending(1)
		]
	}
};

/** Les parties d'une bouteille, de haut en bas. `height` : leur place, de 0 à 1. */
export const bottleParts = [
	{ name: 'La bague', height: 0.03 },
	{ name: 'Le col', height: 0.17 },
	{ name: 'L’épaule', height: 0.36 },
	{ name: 'Le fût', height: 0.66 },
	{ name: 'Le fond', height: 0.97 }
] as const;

/** Les formats, du plus petit au plus grand. */
export const bottleSizes = [
	{ name: 'Piccolo', liters: 0.2 },
	{ name: 'Chopine', liters: 0.25 },
	{ name: 'Fillette', liters: 0.375 },
	{ name: 'Bouteille', liters: 0.75 },
	{ name: 'Magnum', liters: 1.5 },
	{ name: 'Jéroboam', liters: 3 },
	{ name: 'Réhoboam', liters: 4.5 },
	{ name: 'Mathusalem', liters: 6 },
	{ name: 'Salmanazar', liters: 9 },
	{ name: 'Balthazar', liters: 12 },
	{ name: 'Nabuchodonosor', liters: 15 }
] as const;

export const corks = [
	{ name: 'Liège', pros: ['Léger, imperméable, élastique', 'Laisse respirer le vin'], cons: ['Risque de goût de bouchon et de variation gustative'] },
	{ name: 'Synthétique', pros: ['Ne se délite pas à l’ouverture', 'Évite le goût de bouchon'], cons: ['Ne résiste pas bien au vieillissement'] },
	{ name: 'Verre', pros: ['Refermable et hermétique', 'Préserve la fraîcheur'], cons: ['Rare et cher, surtout présent en Allemagne, en Alsace et en Autriche'] },
	{
		name: 'Aluminium',
		pros: ['Refermable et hermétique', 'Garantit un vieillissement régulier d’une bouteille à l’autre'],
		cons: ['Peu de recul pour les vins de garde']
	}
] as const;

/** Du plus large au plus précis. */
export const appellationLevels = [
	{ name: 'Régionale', text: 'Une large zone, avec une grande diversité de styles.', example: 'Bourgogne, Bordeaux, Crémant de Loire' },
	{ name: 'Communale', text: 'Une sous-zone ou un village, avec une identité propre.', example: 'Chablis, Pouilly-Fuissé' },
	{ name: 'Cru', text: 'Des parcelles très précises, reconnues pour leur qualité.', example: 'Premier Cru, puis Grand Cru' }
] as const;

export const vineyardFigures = [
	{ value: '10', label: 'régions viticoles' },
	{ value: '315', label: 'vins en AOC' },
	{ value: '790 000', label: 'hectares' },
	{ value: '10 %', label: 'certifié bio' },
	{ value: '23 %', label: 'de la production exportée' }
] as const;
export const vineyardGrapes = [
	{ name: 'Merlot', percent: 14 }, { name: 'Grenache', percent: 10 }, { name: 'Ugni blanc', percent: 10 },
	{ name: 'Syrah', percent: 8 }, { name: 'Chardonnay', percent: 6 }, { name: 'Autres', percent: 52 }
] as const;
export const productionLabels = [
	{ name: 'Vins en AOC', percent: 47 }, { name: 'Vins en IGP', percent: 28 },
	{ name: 'Distillés en spiritueux', percent: 17 }, { name: 'Vin de France', percent: 8 }
] as const;

export const grapeRankings = [
	{
		place: 'France',
		names: ['Merlot', 'Ugni blanc', 'Grenache', 'Syrah', 'Chardonnay', 'Cabernet Sauvignon', 'Carignan', 'Cabernet franc', 'Pinot noir', 'Sauvignon blanc']
	},
	{
		place: 'Monde',
		names: ['Cabernet Sauvignon', 'Merlot', 'Tempranillo', 'Airen', 'Chardonnay', 'Syrah', 'Grenache', 'Sauvignon blanc', 'Trebbiano toscano', 'Pinot noir']
	}
] as const;

export const vineyardDates = [
	{ period: '3000 av. J.-C. à 500', title: 'Naissance et diffusion', text: 'Le vin apparaît au Proche-Orient. Les Grecs et les Romains le répandent, jusqu’en Bourgogne et dans la vallée du Rhône.' },
	{ period: '500 à 1500', title: 'L’essor des monastères', text: 'Les moines préservent la vigne et développent les grands terroirs. Le commerce s’intensifie avec l’Angleterre.' },
	{ period: '1500 à 1800', title: 'Un produit de luxe', text: 'Le vin s’exporte vers l’Angleterre et les Pays-Bas. Le bouchon de liège et de meilleures bouteilles aident à le conserver.' },
	{ period: '1800 à 1900', title: 'La crise et l’innovation', text: 'Le phylloxéra détruit une grande partie du vignoble : on greffe sur des plants américains. Bordeaux classe ses grands crus en 1855.' },
	{ period: 'Depuis 1900', title: 'Des règles modernes', text: 'Les appellations d’origine contrôlée naissent en 1935.' }
] as const;
