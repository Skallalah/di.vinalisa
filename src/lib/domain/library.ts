import type { Universe } from '../design/universes.ts';
import type { RegionName } from './regions.ts';
import type { RobeHue, Scale } from './robe.ts';
import type { WineColor } from './wine.ts';

/** Le contenu propre à une fiche, en plus de son texte. */
export type SheetExhibit =
	| 'grape-traits' | 'appellation' | 'crus' | 'winemaking' | 'vineyard' | 'robe' | 'aromas' | 'palate' | 'bottle' | 'corks'
	| 'ranking' | 'timeline' | 'anecdotes' | 'useless-facts' | 'recommendations' | 'places';

/** Un pictogramme des infographies Di.Vinalisa, dans `static/drawings`. */
export type DrawingName =
	| 'grappe' | 'france' | 'domaine' | 'appellation' | 'cru' | 'chai' | 'autres-produits'
	| 'panier' | 'fouloir' | 'cuve' | 'barrique' | 'pressoir' | 'futs' | 'filtre' | 'bouteilles' | 'thermometre'
	| 'liege' | 'synthetique' | 'verre-bouchon' | 'capsule'
	| 'sens' | 'calendrier' | 'resistance' | 'climat'
	| 'philippe-le-hardi' | 'henri-iv' | 'dom-perignon' | 'napoleon' | 'alexandre-ii' | 'italie' | 'richesse' | 'rat' | 'sante'
	| 'bouteille-champagne' | 'bouteille-provence' | 'bouteille-alsace' | 'bouteille-bordelais' | 'bouteille-rhone' | 'bouteille-bourgogne';

export interface Sheet {
	slug: string;
	title: string;
	lead: string;
	drawing?: DrawingName;
	/** Le sens du mot, tel que publié, dans le bandeau brun des infographies. */
	definition?: string;
	/** Le nom entier, quand le titre l'abrège. */
	fullTitle?: string;
	/** La carte des régions remplace le dessin. */
	hasMap?: boolean;
	/** Sous le mot défini, comme dans un dictionnaire. */
	gender?: 'nom masculin' | 'nom féminin';
	/** Les mots importants sont entre deux paires d'étoiles, comme en gras dans les infographies. */
	paragraphs: readonly string[];
	/** La remarque au sourire de la Gazette n° 1. */
	aside?: string;
	exhibit?: SheetExhibit;
}
/** Une catégorie à toucher, à l'intérieur d'une partie. `photo` : ce que sa bouteille montre. */
export interface SheetGroup {
	title: string;
	photo: 'label' | 'bottle';
	sheets: readonly Sheet[];
}
export interface Part {
	/** Quand la partie se sépare en catégories. `sheets` les réunit toutes. */
	groups?: readonly SheetGroup[];
	/** Absent quand la rubrique n'a qu'une partie. */
	title?: string;
	sheets: readonly Sheet[];
}
export interface Section {
	slug: string;
	title: string;
	subtitle: string;
	/** Sa catégorie dans la charte, qui décide de la couleur de ses pages. */
	universe: Universe;
	parts: readonly Part[];
}

/** Ce qu'une étiquette dit d'un vin, avec les textes de la Gazette n° 1 et les infographies « Définition ». */
const labelSheets: readonly Sheet[] = [
	{
		slug: 'cepage', title: 'Cépage', lead: 'La variété de vigne.', drawing: 'grappe', exhibit: 'grape-traits',
		gender: 'nom masculin',
		definition: 'Variété de vigne cultivée pour produire du raisin destiné à la vinification.',
		paragraphs: [
			'Il est responsable des **caractéristiques principales du raisin**, et donc du vin produit. Chaque cépage a ses spécificités : des saveurs, des arômes et des caractéristiques uniques.',
			'Le **Chardonnay** donne souvent des vins blancs ronds et beurrés, tandis que le **Cabernet Sauvignon** produit des rouges tanniques et structurés.',
			'Un même cépage peut être cultivé dans plusieurs régions viticoles, mais son expression variera selon le climat, le sol et les techniques de vinification.'
		],
		aside: 'Lorsque quelqu’un vous dit qu’il n’a « pas de Chardonnay mais du Chablis », cela n’a aucun sens : le Chablis est une AOC de Bourgogne, et le Chardonnay est justement le cépage avec lequel on fait du Chablis.'
	},
	{
		slug: 'region-viticole', title: 'Région viticole', lead: 'Le territoire où poussent les vignes.', drawing: 'france', hasMap: true,
		gender: 'nom féminin',
		definition: 'Zone géographique où la culture de la vigne est particulièrement développée et réputée.',
		paragraphs: [
			'Chaque région a des spécificités liées au **climat** (tempéré, chaud, frais), au **sol** (calcaire, argileux, schisteux…) et aux **cépages** qui y sont cultivés.',
			'La **Bourgogne** est célèbre pour ses Pinot noir et ses Chardonnay, tandis que la **région bordelaise** se distingue par ses assemblages de Merlot et de Cabernet Sauvignon.',
			'La région influe fortement sur le style et les qualités du vin, offrant une diversité immense.'
		]
	},
	{
		slug: 'domaine', title: 'Domaine', lead: 'L’exploitation du producteur.', drawing: 'domaine',
		gender: 'nom masculin',
		definition: 'Exploitation viticole : le lieu où le raisin est cultivé, récolté et souvent vinifié.',
		paragraphs: [
			'Il s’agit de l’**ensemble des parcelles de vignes** appartenant à un producteur.',
			'Un domaine peut produire des vins sous **plusieurs appellations** (AOC), selon l’emplacement de ses parcelles et les réglementations en vigueur.',
			'Un domaine situé en Bourgogne peut par exemple proposer un vin de l’AOC « Chablis » pour ses vignes en zone chablisienne, et un autre sous l’AOC « Bourgogne » pour d’autres parcelles.'
		]
	},
	{
		slug: 'aoc', title: 'AOC', fullTitle: 'Appellation d’origine contrôlée (AOC)', lead: 'Appellation d’origine contrôlée.', drawing: 'appellation', exhibit: 'appellation',
		gender: 'nom féminin',
		definition: 'Désignation par son origine géographique d’un produit élaboré selon des règles définies.',
		paragraphs: [
			'Les AOC sont des labels qui garantissent l’**origine géographique** d’un vin et sa conformité à des **règles de production strictes**. Elles assurent sa typicité et sa qualité.',
			'Pour porter l’AOC « Champagne », un vin doit être produit selon des règles spécifiques, dans la région de Champagne.',
			'Un domaine peut produire des vins sous plusieurs AOC, si ses parcelles s’étendent sur des zones aux réglementations différentes.'
		],
		aside: 'L’AOC, ou AOP, est un label : on le retrouve sur bien d’autres produits, comme le fromage. Il régit simplement leurs règles de production. Mais pour le vin, certaines AOC sont devenues très réputées, comme la Romanée-Conti, le vin le plus cher du monde.'
	},
	{
		slug: 'cru', title: 'Cru', lead: 'Un terroir très précis.', drawing: 'cru', exhibit: 'crus',
		gender: 'nom masculin',
		definition: 'Parcelle, ou climat, reconnue pour sa qualité exceptionnelle au sein d’une commune, d’un village ou d’une AOC.',
		paragraphs: [
			'Les crus se distinguent par leur capacité à produire des **vins uniques**, grâce à des conditions idéales mêlant sol, climat, exposition et savoir-faire.',
			'La notion de cru est centrale pour comprendre la **hiérarchie des vins**, notamment dans des régions comme la Bourgogne ou Bordeaux.'
		]
	}
];
const bottleSheets: readonly Sheet[] = [
	{ slug: 'bouteille', title: 'La bouteille', lead: 'Ses parties, ses formes et ses tailles.', drawing: 'bouteille-bordelais', exhibit: 'bottle', paragraphs: [] },
	{ slug: 'bouchon', title: 'Le bouchon', lead: 'Quatre façons de fermer une bouteille.', drawing: 'liege', exhibit: 'corks', paragraphs: [] }
];

/** La bibliothèque éditoriale, d'après les infographies Di.Vinalisa et la Gazette. */
export const sections: readonly Section[] = [
	{
		slug: 'apprendre',
		title: 'Apprendre',
		subtitle: 'notions et théorie',
		universe: 'learn',
		parts: [
			{
				title: 'Définir un vin',
				groups: [
					{ title: 'Les infos sur l’étiquette', photo: 'label', sheets: labelSheets },
					{ title: 'Les éléments de la bouteille', photo: 'bottle', sheets: bottleSheets }
				],
				sheets: [...labelSheets, ...bottleSheets]
			},
			{
				title: 'Produire un vin',
				sheets: [
					{
						slug: 'vinification', title: 'Vinification', lead: 'Du raisin au vin.', drawing: 'chai', exhibit: 'winemaking',
						gender: 'nom féminin',
						definition: 'Processus de fabrication du vin, depuis la récolte du raisin jusqu’à sa mise en bouteille.',
						paragraphs: []
					}
				]
			},
			{
				title: 'Découvrir le vignoble français',
				sheets: [
					{
						slug: 'vignoble-francais', title: 'Le vignoble français', lead: 'Ses chiffres, sa production, ses cépages.', drawing: 'bouteilles', exhibit: 'vineyard',
						paragraphs: []
					},
					{ slug: 'cepages-les-plus-plantes', title: 'Les dix premiers cépages', lead: 'En France et dans le monde.', drawing: 'grappe', exhibit: 'ranking', paragraphs: [] },
					{ slug: 'dates-cles', title: 'Les dates clés', lead: 'Cinq mille ans de vigne.', drawing: 'calendrier', exhibit: 'timeline', paragraphs: [] }
				]
			}
		]
	},
	{
		slug: 'deguster',
		title: 'Déguster',
		subtitle: 'robe, nez et bouche',
		universe: 'taste',
		parts: [
			{
				title: 'Apprendre à déguster',
				sheets: [
					{ slug: 'observer-la-robe', title: 'Observer la robe', lead: 'Couleur, limpidité et larmes.', exhibit: 'robe', paragraphs: [] },
					{ slug: 'sentir-les-aromes', title: 'Sentir les arômes', lead: 'Fruits, fleurs, minéraux et les autres.', exhibit: 'aromas', paragraphs: [] },
					{ slug: 'gouter-le-vin', title: 'Goûter le vin', lead: 'Sa structure, puis sa longueur.', exhibit: 'palate', paragraphs: [] }
				]
			}
		]
	},
	{
		slug: 'boire',
		title: 'Boire',
		subtitle: 'reco et découvertes',
		universe: 'drink',
		parts: [
			{
				sheets: [
					{ slug: 'trouver-une-bouteille', title: 'Trouver une bouteille', lead: 'Celles que je recommande, selon ton budget.', drawing: 'panier', exhibit: 'recommendations', paragraphs: [] },
					{ slug: 'nouveaux-lieux', title: 'Découvrir de nouveaux lieux', lead: 'Cavistes et bars à vin, sur la carte.', drawing: 'appellation', exhibit: 'places', paragraphs: [] }
				]
			}
		]
	},
	{
		slug: 'fun-facts',
		title: 'Fun Facts',
		subtitle: 'anecdotes et infos insolites',
		universe: 'curiosity',
		parts: [
			{
				sheets: [
					{ slug: 'anecdotes', title: 'Anecdotes', lead: 'Des rois, un moine et un tsar.', drawing: 'henri-iv', exhibit: 'anecdotes', paragraphs: [] },
					{ slug: 'savoirs-inutiles', title: 'Savoirs inutiles', lead: 'À placer au bon moment.', drawing: 'italie', exhibit: 'useless-facts', paragraphs: [] }
				]
			}
		]
	}
];

export const sheetsOf = ({ parts }: Section): readonly Sheet[] => parts.flatMap(({ sheets }) => sheets);
export const sheets: readonly Sheet[] = sections.flatMap(sheetsOf);
export const findSheet = (slug: string) => sheets.find((sheet) => sheet.slug === slug);
export const findSection = (slug: string) => sections.find((section) => section.slug === slug);

/** Ce qui distingue un cépage d'un autre. */
export const grapeTraits: readonly { label: string; drawing: DrawingName }[] = [
	{ label: 'Les arômes', drawing: 'sens' },
	{ label: 'La date de maturité', drawing: 'calendrier' },
	{ label: 'La résistance aux maladies et parasites', drawing: 'resistance' },
	{ label: 'La morphologie', drawing: 'grappe' },
	{ label: 'L’adaptation au climat', drawing: 'climat' }
];

/** L'infographie « Le système des AOC ». */
export const appellationSystem = {
	year: '1935',
	text: '**Joseph Capus**, alors ministre de l’Agriculture, crée l’**Institut national de l’origine et de la qualité** (INAO), qui veille à la protection des AOC et à la qualité des produits sous signe officiel, notamment le vin.',
	duties: [
		'**Reconnaître les AOC**, lorsque le vignoble bénéficie d’une antériorité historique et à la demande des syndicats de ses producteurs.',
		'**S’assurer** que les organismes de contrôle indépendants vérifient **le respect du cahier des charges** lié à l’AOC.'
	]
} as const;

/** L'infographie « Les critères des AOC ». */
export const appellationRules = [
	'Cépages', 'Modes de culture', 'Densité de plantation', 'Taille', 'Rendement maximal', 'Richesse minimale et maximale des raisins'
] as const;

/** La robe, ses trois critères. */
export const robeCriteria = [
	{
		title: 'La couleur', text: 'Teinte du vin, son intensité et ses reflets.',
		cases: [
			{ label: 'Selon l’âge', text: 'Un rouge va du violet au tuilé. Un blanc, du vert pâle à l’ambré.' },
			{ label: 'Selon le cépage et la région', text: 'Pinot noir de Bourgogne : robe claire. Syrah du Rhône : robe intense.' }
		]
	},
	{
		title: 'La limpidité', text: 'Clarté du vin, présence ou non de particules en suspension.',
		cases: [
			{ label: 'Limpide', text: 'Bien filtré, stable.' },
			{ label: 'Trouble', text: 'Vin naturel ou non filtré, fermentation mal maîtrisée ou instabilité microbienne.' }
		]
	},
	{
		title: 'Les larmes', text: 'Traînées qui descendent le long du verre après rotation : la consistance du vin.',
		cases: [
			{ label: 'Épaisses, lentes et nombreuses', text: 'Riche en alcool ou en sucre, comme un liquoreux ou un rouge corsé.' },
			{ label: 'Fines et rapides', text: 'Plus léger en alcool.' }
		]
	}
] as const;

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
	/** Les sols publiés pour ce cépage, par région. */
	soils: Partial<Record<RegionName, string>>;
	traits: readonly { label: string; value: Scale }[];
	/** Régions citées, à montrer sur la carte. */
	regions: readonly RegionName[];
	/** Ce que le climat change, du plus frais au plus chaud, et les régions citées pour chacun. */
	climates: readonly { label: string; style?: string; regions: readonly RegionName[]; aromas: readonly { id: string; label: string }[] }[];
}

export const grapeProfiles: Record<string, GrapeProfile> = {
	Chardonnay: {
		color: 'white',
		lead: 'Il s’adapte à de nombreux climats et sols, et donne des vins très différents.',
		rank: '5e cépage le plus cultivé, au monde comme en France',
		soils: { Bourgogne: 'Calcaro-marneux', Champagne: 'Crayeux', 'Languedoc-Roussillon': 'Calcaire' },
		traits: [{ label: 'Acidité', value: 4 }, { label: 'Alcool', value: 4 }, { label: 'Fruit', value: 4 }],
		regions: ['Bourgogne', 'Champagne', 'Jura', 'Languedoc-Roussillon'],
		climates: [
			{
				label: 'Climat frais', regions: ['Champagne'],
				aromas: [
					{ id: 'citron', label: 'Citron' }, { id: 'pomme-verte', label: 'Pomme verte' },
					{ id: 'fleurs-blanches', label: 'Fleurs blanches' }, { id: 'huitre', label: 'Notes iodées' }
				]
			},
			{
				label: 'Climat tempéré', regions: ['Bourgogne'], style: 'Des vins tendus, frais, minéraux.',
				aromas: [
					{ id: 'poire', label: 'Poire' }, { id: 'peche', label: 'Pêche' }, { id: 'noisette', label: 'Noisette' },
					{ id: 'beurre', label: 'Beurre' }, { id: 'miel', label: 'Miel' }, { id: 'brioche', label: 'Brioche' }
				]
			},
			{
				label: 'Climat chaud', regions: ['Languedoc-Roussillon'], style: 'Des vins plus riches, plus ronds.',
				aromas: [
					{ id: 'ananas', label: 'Ananas' }, { id: 'melon', label: 'Melon' },
					{ id: 'mangue', label: 'Mangue' }, { id: 'vanille', label: 'Vanille' }
				]
			}
		]
	},
	'Pinot noir': {
		color: 'red',
		lead: 'De grands rouges en Bourgogne, des blancs de noirs et des assemblages en Champagne.',
		rank: '9e cépage le plus cultivé en France',
		soils: { Bourgogne: 'Calcaro-marneux', Champagne: 'Crayeux', Loire: 'Silex' },
		traits: [{ label: 'Acidité', value: 5 }, { label: 'Alcool', value: 3 }, { label: 'Fruit', value: 4 }, { label: 'Tanins', value: 2 }],
		regions: ['Bourgogne', 'Champagne', 'Alsace', 'Loire', 'Jura', 'Languedoc-Roussillon'],
		climates: [
			{
				label: 'Climat frais', regions: ['Champagne', 'Bourgogne'], style: 'Des vins fins, sur les fruits rouges frais.',
				aromas: [
					{ id: 'fruits-rouges', label: 'Framboise, fraise, cerise' }, { id: 'violette', label: 'Violette' },
					{ id: 'champignon', label: 'Champignon, truffe' }
				]
			},
			{
				label: 'Climat tempéré', regions: ['Alsace'], style: 'Des rouges légers, frais, gourmands.',
				aromas: [
					{ id: 'fruits-rouges', label: 'Framboise, fraise, cerise' }, { id: 'rose', label: 'Rose' },
					{ id: 'fruits-noirs', label: 'Cassis' }
				]
			},
			{
				label: 'Climat chaud', regions: ['Languedoc-Roussillon'],
				aromas: [
					{ id: 'fruits-noirs', label: 'Cerise noire, mûre, prune' }, { id: 'boise', label: 'Boisé' }
				]
			}
		]
	}
};

export type WineStyle = 'red' | 'white' | 'rose';
export interface WinemakingStep {
	title: string;
	drawings: readonly DrawingName[];
	text?: string;
	/** Ce que montrent les deux dessins, quand il y en a deux. */
	vessels?: string;
	/** Les étapes longues : ce qui s'y passe. */
	stages?: readonly { name: string; formula?: string }[];
	/** Deux façons de faire, au choix : le rosé de pressurage direct, ou de saignée. */
	choices?: readonly { title: string; drawing: DrawingName; text: string; result: string }[];
}
const harvest: WinemakingStep = { title: 'Vendange et tri', drawings: ['panier'] };
const alcoholic = { name: 'Fermentation alcoolique', formula: 'Levures + sucres → éthanol + gaz carbonique' };
const ending: readonly WinemakingStep[] = [
	{
		title: 'Élevage', drawings: ['futs'],
		stages: [{ name: 'Fermentation malolactique', formula: 'Bactéries lactiques + acide malique → acide lactique + gaz carbonique' }, { name: 'Soutirage' }]
	},
	{
		title: 'Collage et filtration', drawings: ['filtre'],
		text: 'Ajout d’agents naturels pour agglomérer et éliminer les particules instables, puis passage du vin à travers un support pour retirer les dernières particules fines.'
	},
	{ title: 'Mise en bouteille', drawings: ['bouteilles'] }
];
export const winemaking: Record<WineStyle, { steps: readonly WinemakingStep[] }> = {
	red: {
		steps: [
			harvest,
			{ title: 'Foulage', drawings: ['fouloir'], text: 'Éclatement des baies de raisin pour libérer le jus, tout en gardant les peaux en contact (et parfois les rafles).' },
			{ title: 'Cuvaison', drawings: ['cuve', 'barrique'], vessels: 'En cuve ou en barrique', stages: [{ name: 'Macération' }, alcoholic, { name: 'Pigeage ou remontage' }] },
			{
				title: 'Pressurage ou écoulage', drawings: ['barrique', 'pressoir'], vessels: 'Vin de goutte et vin de presse',
				text: 'Séparation du vin de goutte (liquide) du marc après fermentation, puis extraction du jus restant contenu dans le marc.'
			},
			...ending
		]
	},
	white: {
		steps: [
			harvest,
			{ title: 'Pressurage rapide', drawings: ['pressoir'], text: 'Presse des grappes entières, pour éviter toute coloration du jus par la peau.' },
			{
				title: 'Débourbage', drawings: ['thermometre'],
				text: 'De 12 à 24 heures entre 5 et 10 °C : clarification du moût en éliminant les particules solides (bourbes), pour un vin plus fin et plus stable.'
			},
			{ title: 'Fermentation', drawings: ['cuve', 'barrique'], vessels: 'En cuve ou en barrique', stages: [alcoholic, { name: 'Pigeage ou remontage' }] },
			...ending
		]
	},
	rose: {
		steps: [
			harvest,
			{ title: 'Foulage', drawings: ['fouloir'], text: 'Éclatement des baies de raisin pour libérer le jus, tout en gardant les peaux en contact.' },
			{
				title: 'Pressurage lent ou macération', drawings: ['pressoir', 'barrique'],
				choices: [
					{ title: 'Pressurage lent', drawing: 'pressoir', text: 'Pour permettre la coloration du jus.', result: 'Rosé de pressurage direct' },
					{ title: 'Macération et pressurage', drawing: 'barrique', text: 'Macération pendant quelques heures, puis prélèvement du jus.', result: 'Rosé de saignée' }
				]
			},
			{ title: 'Fermentation', drawings: ['cuve', 'barrique'], vessels: 'En cuve ou en barrique', stages: [alcoholic, { name: 'Pigeage ou remontage' }] },
			...ending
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

/** Les bouteilles qui se reconnaissent à leur silhouette, dans l'ordre de l'infographie. */
export const bottleShapes: readonly { region: RegionName; name: string; drawing: DrawingName }[] = [
	{ region: 'Champagne', name: 'Champagne', drawing: 'bouteille-champagne' },
	{ region: 'Provence', name: 'Provence', drawing: 'bouteille-provence' },
	{ region: 'Alsace', name: 'Alsace', drawing: 'bouteille-alsace' },
	{ region: 'Bordelais', name: 'Bordeaux', drawing: 'bouteille-bordelais' },
	{ region: 'Rhône', name: 'Rhône', drawing: 'bouteille-rhone' },
	{ region: 'Bourgogne', name: 'Bourgogne', drawing: 'bouteille-bourgogne' }
];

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
	{ name: 'Liège', drawing: 'liege', pros: ['Léger, imperméable, élastique', 'Laisse respirer le vin'], cons: ['Risque de goût de bouchon et de variation gustative'] },
	{ name: 'Synthétique', drawing: 'synthetique', pros: ['Ne se délite pas à l’ouverture', 'Évite le goût de bouchon'], cons: ['Ne résiste pas bien au vieillissement'] },
	{ name: 'Verre', drawing: 'verre-bouchon', pros: ['Refermable et hermétique', 'Préserve la fraîcheur'], cons: ['Rare et cher, surtout présent en Allemagne, en Alsace et en Autriche'] },
	{
		name: 'Aluminium', drawing: 'capsule',
		pros: ['Refermable et hermétique', 'Garantit un vieillissement régulier d’une bouteille à l’autre'],
		cons: ['Peu de recul pour les vins de garde']
	}
] as const;

/** L'infographie « La hiérarchie des AOC », du plus large au plus précis, avec les textes de la Gazette n° 1. */
export const appellationLevels = [
	{
		name: 'AOC régionales',
		text: 'Elles couvrent de larges zones géographiques, englobant plusieurs sous-régions ou villages. Elles offrent une grande diversité de styles, car elles regroupent des terroirs variés.',
		example: '« Bourgogne », « Bordeaux », « Crémant de Loire »',
		trait: 'Ce sont souvent des vins accessibles, qui introduisent aux caractéristiques générales de la région.'
	},
	{
		name: 'AOC « communales » ou « villages »',
		text: 'Plus spécifiques que les régionales, elles correspondent à des sous-zones géographiques ou à des villages ayant une identité propre.',
		example: '« Chablis » en Bourgogne, « Pouilly-Fuissé » en Mâconnais',
		trait: 'Ces vins reflètent davantage un terroir précis, tout en restant variés selon les parcelles et les producteurs.'
	},
	{
		name: 'AOC en crus',
		text: 'Des parcelles ou climats, des terroirs très précis, identifiés pour leur qualité exceptionnelle.',
		example: '« Chablis Premier Cru »'
	}
] as const;

/** Les deux rangs d'un cru, du premier au plus haut. */
export const cruLevels = [
	{
		rank: 'premier', name: 'Premier cru',
		text: 'Une parcelle de **grande qualité**, située au sein d’une appellation, mais légèrement en dessous du niveau Grand Cru.',
		trait: 'Ces terroirs bénéficient de conditions particulièrement favorables pour produire des vins expressifs, fins et équilibrés, souvent très typés selon leur lieu d’origine.'
	},
	{
		rank: 'grand', name: 'Grand cru',
		text: 'Le **sommet de la hiérarchie** : des parcelles ou climats exceptionnellement réputés, pour des vins d’une qualité et d’un potentiel de garde inégalés.',
		trait: 'Ces terroirs, souvent très restreints en surface, combinent des conditions idéales de sol, de climat et d’exposition, et donnent des vins qui incarnent le summum de l’élégance et de la complexité.'
	}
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
