import type { WineColor } from './wine.ts';

export interface Aroma {
	/** Aussi le nom de son dessin, dans `design/aroma-drawings.ts`. */
	id: string;
	label: string;
}

export interface AromaFamily {
	label: string;
	aromas: readonly Aroma[];
}

/** Les quatre familles pour débuter : la fiche « Sentir les arômes », le quiz, et les premières fiches de dégustation. */
export const aromaBasics: readonly AromaFamily[] = [
	{
		label: 'Fruits',
		aromas: [
			{ id: 'fruits-rouges', label: 'Fruits rouges' },
			{ id: 'fruits-noirs', label: 'Fruits noirs' },
			{ id: 'agrumes', label: 'Agrumes' },
			{ id: 'fruits-blancs', label: 'Fruits blancs' },
			{ id: 'fruits-secs', label: 'Fruits secs' }
		]
	},
	{
		label: 'Fleurs',
		aromas: [
			{ id: 'violette', label: 'Violette' },
			{ id: 'rose', label: 'Rose' },
			{ id: 'fleurs-blanches', label: 'Fleurs blanches' }
		]
	},
	{
		label: 'Minéraux',
		aromas: [
			{ id: 'pierre-a-fusil', label: 'Pierre à fusil' },
			{ id: 'silex', label: 'Silex' },
			{ id: 'salin', label: 'Salin' }
		]
	},
	{
		label: 'Autres',
		aromas: [
			{ id: 'boise', label: 'Boisé' },
			{ id: 'epices', label: 'Épices' },
			{ id: 'vanille', label: 'Vanille' },
			{ id: 'vegetal', label: 'Végétal' }
		]
	}
];

type Row = readonly [id: string, label: string];
interface Category {
	label: string;
	/** Chez les rouges et les blancs. */
	both?: readonly Row[];
	red?: readonly Row[];
	white?: readonly Row[];
}

/**
 * Les arômes d'une dégustation, par catégorie et par couleur de vin.
 * Le partage entre rouges et blancs suit « Les arômes du vin » (Hachette Vins) ; les minéraux, le cèdre, la mandarine
 * et la fleur d'oranger viennent d'iDealwine, qui ne les attribue pas à une couleur. Voir docs/aromes.md.
 */
const categories: readonly Category[] = [
	{ label: 'Fruits rouges', red: [['cerise', 'Cerise'], ['framboise', 'Framboise'], ['fraise', 'Fraise'], ['groseille', 'Groseille']] },
	{ label: 'Fruits noirs', red: [['cassis', 'Cassis'], ['mure', 'Mûre'], ['myrtille', 'Myrtille']] },
	{
		label: 'Agrumes',
		white: [['citron', 'Citron'], ['orange', 'Orange'], ['pamplemousse', 'Pamplemousse'], ['mandarine', 'Mandarine'], ['agrumes-confits', 'Agrumes confits']]
	},
	{ label: 'Fruits blancs', white: [['pomme-verte', 'Pomme'], ['poire', 'Poire'], ['coing', 'Coing']] },
	{ label: 'Fruits jaunes', white: [['peche', 'Pêche'], ['abricot', 'Abricot'], ['mirabelle', 'Mirabelle'], ['melon', 'Melon']] },
	{ label: 'Fruits exotiques', white: [['ananas', 'Ananas'], ['mangue', 'Mangue'], ['litchi', 'Litchi'], ['passion', 'Fruit de la passion']] },
	{ label: 'Autres fruits', red: [['prune', 'Prune'], ['banane', 'Banane']] },
	{
		label: 'Fruits secs et cuits',
		both: [['figue', 'Figue'], ['noix', 'Noix'], ['amande', 'Amande'], ['confiture', 'Confiture']],
		red: [['pruneau', 'Pruneau']],
		white: [['noisette', 'Noisette'], ['raisins-secs', 'Raisins secs'], ['datte', 'Datte']]
	},
	{
		label: 'Fleurs',
		both: [['rose', 'Rose']],
		red: [['violette', 'Violette'], ['pivoine', 'Pivoine'], ['iris', 'Iris']],
		white: [
			['acacia', 'Acacia'], ['chevrefeuille', 'Chèvrefeuille'], ['tilleul', 'Tilleul'], ['genet', 'Genêt'], ['jasmin', 'Jasmin'],
			['lys', 'Lys'], ['camomille', 'Camomille'], ['fleur-d-oranger', 'Fleur d’oranger']
		]
	},
	{
		label: 'Herbes et garrigue',
		both: [['thym', 'Thym'], ['romarin', 'Romarin'], ['eucalyptus', 'Eucalyptus']],
		white: [['menthe', 'Menthe'], ['verveine', 'Verveine'], ['melisse', 'Mélisse'], ['sauge', 'Sauge'], ['anis', 'Anis'], ['coriandre', 'Coriandre']]
	},
	{
		label: 'Végétal',
		both: [['poivron-vert', 'Poivron vert'], ['foin', 'Foin']],
		white: [['herbe-coupee', 'Herbe coupée'], ['buis', 'Buis'], ['bourgeon-de-cassis', 'Bourgeon de cassis'], ['the', 'Thé']]
	},
	{
		label: 'Sous-bois',
		both: [['champignon', 'Champignon']],
		red: [['truffe', 'Truffe'], ['humus', 'Humus']],
		white: [['fougere', 'Fougère'], ['lierre', 'Lierre']]
	},
	{
		label: 'Épices',
		both: [['poivre', 'Poivre'], ['vanille', 'Vanille'], ['cannelle', 'Cannelle'], ['muscade', 'Muscade']],
		red: [['reglisse', 'Réglisse'], ['girofle', 'Clou de girofle'], ['paprika', 'Paprika']]
	},
	{
		label: 'Boisé',
		both: [['resine', 'Résine']],
		red: [['chene', 'Chêne'], ['cedre', 'Cèdre'], ['pin', 'Pin'], ['santal', 'Santal']],
		white: [['cire', 'Cire d’abeille']]
	},
	{
		label: 'Grillé et fumé',
		both: [['pain-grille', 'Pain grillé'], ['tabac', 'Tabac'], ['fumee', 'Fumée']],
		red: [['cafe', 'Café'], ['cacao', 'Cacao'], ['caramel', 'Caramel']]
	},
	{
		label: 'Gourmandises',
		white: [
			['beurre', 'Beurre'], ['brioche', 'Brioche'], ['pain-frais', 'Pain frais'], ['creme', 'Crème'], ['miel', 'Miel'],
			['praline', 'Praline'], ['pate-d-amande', 'Pâte d’amande']
		]
	},
	{
		label: 'Minéral',
		both: [['pierre-a-fusil', 'Pierre à fusil'], ['silex', 'Silex'], ['salin', 'Salin']],
		red: [['graphite', 'Graphite']],
		white: [['craie', 'Craie'], ['hydrocarbure', 'Pétrole']]
	},
	{ label: 'Animal', red: [['cuir', 'Cuir'], ['gibier', 'Gibier'], ['fourrure', 'Fourrure'], ['musc', 'Musc'], ['viande', 'Jus de viande']] }
];

const toFamilies = (color: WineColor): readonly AromaFamily[] =>
	categories
		.map((category) => ({
			label: category.label,
			aromas: [...(category.both ?? []), ...(category[color] ?? [])].map(([id, label]) => ({ id, label }))
		}))
		// Une catégorie qui n'a rien de propre à cette couleur ne s'affiche pas.
		.filter(({ aromas }) => aromas.length);

const families: Record<WineColor, readonly AromaFamily[]> = { red: toFamilies('red'), white: toFamilies('white') };

export const aromaFamiliesOf = (color: WineColor) => families[color];

/** Tous les arômes connus. Ceux des premières fiches y restent, sinon elles les perdraient. */
export const allAromas: readonly Aroma[] = [
	...new Map([...aromaBasics, ...families.white, ...families.red].flatMap(({ aromas }) => aromas).map((aroma) => [aroma.id, aroma])).values()
];
const aromasById = new Map(allAromas.map((aroma) => [aroma.id, aroma]));

export const findAroma = (id: string) => aromasById.get(id);

export const findAromas = (ids: readonly string[]) => ids.flatMap((id) => findAroma(id) ?? []);

/** Les arômes choisis qui n'ont pas de place dans les catégories de ce vin : anciennes fiches, ou arôme d'une autre couleur. */
export const otherAromas = (ids: readonly string[], color: WineColor) =>
	findAromas(ids).filter(({ id }) => !families[color].some(({ aromas }) => aromas.some((aroma) => aroma.id === id)));
