import type { RobeHue, Scale } from './robe.ts';
import type { WineColor } from './wine.ts';

/** L'expérience propre à une fiche, en plus de son texte. */
export type SheetExhibit = 'robe' | 'hues-red' | 'hues-white' | 'aromas' | 'palate' | 'winemaking' | 'hierarchy' | 'bottle' | 'grape' | 'map';

export interface Sheet {
	slug: string;
	title: string;
	lead: string;
	paragraphs: readonly string[];
	/** La phrase à garder en tête. */
	takeaway?: string;
	source: string;
	exhibit?: SheetExhibit;
	/** Le cépage décrit, pour les fiches cépages. */
	grape?: string;
}
export interface Section {
	title: string;
	subtitle: string;
	sheets: readonly Sheet[];
}

/** La bibliothèque éditoriale de Di.Vinalisa. */
export const sections: readonly Section[] = [
	{
		title: 'Définir',
		subtitle: 'les mots du vin',
		sheets: [
			{
				slug: 'cepage', title: 'Cépage', lead: 'La variété de vigne.',
				paragraphs: [
					'Dans le vin, le cépage désigne la variété du raisin utilisé. Un même cépage peut donner des vins différents selon le lieu et la vinification.',
					'Il en existe environ 10 000, entre raisins de table et raisins de cuve. On les distingue par leurs arômes, leur date de maturité, leur morphologie, leur résistance aux maladies et leur adaptation au climat.'
				],
				takeaway: 'Chardonnay est un cépage. Chablis est une appellation.',
				source: 'Di.Vinalisa, p. 8 et 9 ; La Gazette, p. 6'
			},
			{
				slug: 'region-viticole', title: 'Région viticole', lead: 'Le territoire où poussent les vignes.', exhibit: 'map',
				paragraphs: ['Une région viticole regroupe des vignobles dont les sols, les climats et les cépages contribuent à la diversité des vins.'],
				takeaway: 'La Bourgogne et le Bordelais sont deux régions, chacune avec plusieurs appellations.',
				source: 'La Gazette, p. 6'
			},
			{
				slug: 'domaine', title: 'Domaine', lead: 'L’exploitation du producteur.',
				paragraphs: ['Le domaine est l’exploitation viticole. Il peut travailler plusieurs parcelles et produire des vins sous différentes appellations.'],
				takeaway: 'Un même domaine peut produire un Chablis et un Bourgogne, si ses parcelles et ses vins en respectent les règles.',
				source: 'La Gazette, p. 6'
			},
			{
				slug: 'aoc', title: 'AOC', lead: 'L’origine et les règles de production.', exhibit: 'hierarchy',
				paragraphs: [
					'L’appellation d’origine contrôlée associe un produit à une aire délimitée et à un cahier des charges.',
					'Pour un vin, il peut préciser les cépages, les modes de culture, la densité de plantation, la taille, le rendement maximal ou la richesse des raisins.'
				],
				takeaway: 'Bourgogne est une appellation régionale. Chablis correspond à une aire plus précise.',
				source: 'Di.Vinalisa, p. 37 à 40 ; La Gazette, p. 7'
			},
			{
				slug: 'cru', title: 'Cru', lead: 'Une mention à lire dans son contexte.',
				paragraphs: [
					'Le mot « cru » n’a pas la même portée partout. En Bourgogne, Premier Cru et Grand Cru renvoient à des terroirs délimités, dans un système propre au vignoble.',
					'Dans le Bordelais, un classement de crus peut porter sur des propriétés.'
				],
				takeaway: 'Ne compare pas les Premiers et Grands Crus d’une région à l’autre : ce n’est pas une seule échelle.',
				source: 'La Gazette, p. 7'
			},
			{
				slug: 'vinification', title: 'Vinification', lead: 'Du raisin au vin.', exhibit: 'winemaking',
				paragraphs: ['La vinification va de la récolte du raisin à la mise en bouteille. La fermentation alcoolique en est le cœur : les levures transforment les sucres en éthanol et en gaz carbonique.'],
				takeaway: 'Le rouge fermente avec les peaux. Le blanc en est séparé avant.',
				source: 'Di.Vinalisa, p. 21 à 24'
			},
			{
				slug: 'bouteille', title: 'La bouteille', lead: 'De la bague au fond.', exhibit: 'bottle',
				paragraphs: ['Chaque partie d’une bouteille a son nom. La forme change aussi d’une région à l’autre.'],
				source: 'Di.Vinalisa, La bouteille'
			}
		]
	},
	{
		title: 'Déguster',
		subtitle: 'robe, nez et bouche',
		sheets: [
			{
				slug: 'observer-la-robe', title: 'Observer la robe', lead: 'Teinte, intensité, limpidité et larmes.', exhibit: 'robe',
				paragraphs: ['Incline le verre sur un fond clair, puis regarde ces quatre critères l’un après l’autre.'],
				takeaway: 'Une robe trouble ne suffit pas à diagnostiquer un défaut.',
				source: 'Di.Vinalisa, p. 2 ; La Gazette, p. 8 et 9'
			},
			{
				slug: 'robe-des-rouges', title: 'La robe des rouges', lead: 'Pourpre, grenat, rubis, tuilé.', exhibit: 'hues-red',
				paragraphs: ['Le cépage, le style et la conservation comptent autant que l’âge. Rubis et grenat ne sont pas des étapes obligatoires.'],
				takeaway: 'La robe est un indice, pas une façon de dater un vin.',
				source: 'Di.Vinalisa, p. 12 ; La Gazette, p. 13'
			},
			{
				slug: 'robe-des-blancs', title: 'La robe des blancs', lead: 'Argenté, jaune pâle, jaune or, ambré.', exhibit: 'hues-white',
				paragraphs: ['Une teinte dorée ou ambrée peut refléter le style du vin autant que son évolution.'],
				takeaway: 'Les âges sont des repères indicatifs, pas un barème.',
				source: 'Di.Vinalisa, p. 34 ; La Gazette, p. 12'
			},
			{
				slug: 'nez-et-aromes', title: 'Le nez et les arômes', lead: 'Reconnaître les familles aromatiques.', exhibit: 'aromas',
				paragraphs: ['Sens le vin sans le faire tourner, puis après une légère rotation. Commence par une famille, puis précise si tu reconnais un arôme.'],
				takeaway: 'Dis d’abord « fruits rouges », puis « cerise » si tu la reconnais.',
				source: 'La Gazette, p. 8 et 9'
			},
			{
				slug: 'bouche-et-longueur', title: 'La bouche et la longueur', lead: 'Décrire la structure et la finale.', exhibit: 'palate',
				paragraphs: ['La longueur est le temps pendant lequel les arômes restent perceptibles après avoir avalé ou recraché.'],
				takeaway: 'Ne confonds pas cette persistance avec la chaleur de l’alcool ou l’astringence.',
				source: 'La Gazette, p. 8 et 9'
			}
		]
	},
	{
		title: 'Découvrir',
		subtitle: 'cépages et adresses',
		sheets: [
			{
				slug: 'chardonnay', title: 'Chardonnay', lead: 'Un cépage blanc, du plus tendu au plus rond.', exhibit: 'grape', grape: 'Chardonnay',
				paragraphs: ['Le Chardonnay peut donner des vins frais et tendus ou plus ronds. Le climat et la façon de faire le vin contribuent à ces différences.'],
				source: 'Di.Vinalisa, p. 20 et 27 ; La Gazette, p. 6'
			},
			{
				slug: 'pinot-noir', title: 'Pinot noir', lead: 'Un cépage noir, souvent marqué par les fruits rouges.', exhibit: 'grape', grape: 'Pinot noir',
				paragraphs: ['Il donne notamment des rouges en Bourgogne. Il entre aussi dans des assemblages de Champagne et peut être vinifié en blanc, pour un blanc de noirs.'],
				source: 'Di.Vinalisa, p. 41 et 47'
			},
			{
				slug: 'julhes-saint-martin', title: 'Julhès Saint-Martin', lead: 'Caviste, Paris 10e.',
				paragraphs: ['59 rue du Faubourg Saint-Martin, 75010 Paris. C’est l’adresse citée dans La Gazette.'],
				takeaway: 'Pour une cuvée précise, donne le domaine, le nom du vin et le millésime.',
				source: 'La Gazette, p. 44'
			}
		]
	}
];

export const sheets: readonly Sheet[] = sections.flatMap((section) => section.sheets);
export const findSheet = (slug: string) => sheets.find((sheet) => sheet.slug === slug);
export const nextSheet = (slug: string): Sheet | undefined => sheets[sheets.findIndex((sheet) => sheet.slug === slug) + 1];

export const hueNotes: Record<RobeHue, { age: string; examples: string }> = {
	pourpre: { age: '1 à 2 ans', examples: 'Cahors (Malbec), nord du Rhône (Syrah)' },
	grenat: { age: '3 à 5 ans', examples: 'Bordeaux, sud du Rhône, Languedoc' },
	rubis: { age: '8 à 15 ans', examples: 'Bourgogne (Pinot noir), Loire, Beaujolais' },
	tuile: { age: 'plus de 15 ans', examples: 'Grands crus de garde, Roussillon' },
	argente: { age: '1 à 2 ans', examples: 'Muscadet, Chablis, Alsace' },
	'jaune-pale': { age: '3 à 5 ans', examples: 'Bourgogne blanc, Bordeaux blanc sec' },
	'jaune-or': { age: '8 à 15 ans', examples: 'Graves, Jura, Loire' },
	ambre: { age: 'plus de 15 ans', examples: 'Sauternes, Monbazillac, vin jaune du Jura' }
};

interface GrapeProfile {
	color: WineColor;
	traits: readonly { label: string; value: Scale }[];
	/** Régions citées, à montrer sur la carte. */
	regions: readonly string[];
	/** Ce que le climat change, du plus frais au plus chaud. */
	climates: readonly { label: string; aromas: readonly { label: string; image: string }[] }[];
}
const at = (name: string) => `/aromas/${name}.png`;

export const grapeProfiles: Record<string, GrapeProfile> = {
	Chardonnay: {
		color: 'white',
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
				label: 'Climat tempéré',
				aromas: [
					{ label: 'Poire', image: at('poire') }, { label: 'Pêche', image: at('peche') }, { label: 'Noisette', image: at('noisette') },
					{ label: 'Beurre', image: at('beurre') }, { label: 'Miel', image: at('miel') }, { label: 'Brioche', image: at('brioche') }
				]
			},
			{
				label: 'Climat chaud',
				aromas: [
					{ label: 'Ananas', image: at('ananas') }, { label: 'Melon', image: at('melon') },
					{ label: 'Mangue', image: at('mangue') }, { label: 'Vanille', image: at('vanille') }
				]
			}
		]
	},
	'Pinot noir': {
		color: 'red',
		traits: [{ label: 'Acidité', value: 5 }, { label: 'Alcool', value: 3 }, { label: 'Fruit', value: 4 }, { label: 'Tanins', value: 2 }],
		regions: ['Bourgogne', 'Champagne', 'Alsace', 'Loire', 'Jura', 'Languedoc-Roussillon'],
		climates: [
			{
				label: 'Climat frais',
				aromas: [
					{ label: 'Framboise, fraise, cerise', image: at('fruits-rouges') }, { label: 'Violette', image: at('violette') },
					{ label: 'Champignon, truffe', image: at('champignon') }
				]
			},
			{
				label: 'Climat tempéré',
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

/** Du plus large au plus précis. */
export const appellationLevels = [
	{ name: 'Régionale', text: 'L’aire la plus large. Bourgogne en est une.' },
	{ name: 'Communale ou village', text: 'Une aire plus précise, comme Chablis.' },
	{ name: 'Cru', text: 'En Bourgogne, Premier Cru et Grand Cru renvoient à des terroirs délimités.' }
] as const;
