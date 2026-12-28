import type { Appellation, Atlas } from './atlas.ts';
import { appellationKey } from './collection.ts';

export type CruRank = 'grand' | 'premier' | 'cru';
export const cruNames: Record<CruRank, string> = { grand: 'Grand cru', premier: 'Premier cru', cru: 'Cru' };
const groupNames: Record<CruRank, string> = { grand: 'Grands crus', premier: 'Premiers crus', cru: 'Crus' };
/** Le mot propre à certaines AOC pour les lieux qui complètent leur nom. */
const ownNames: Readonly<Record<string, string>> = {
	'Muscadet Sèvre-et-Maine': 'Crus communaux',
	'Coteaux du Layon': 'Communes',
	'Fiefs vendéens': 'Dénominations'
};

/**
 * Les AOC dont certaines parcelles, ou certaines communes, portent la mention « premier cru ».
 * Bourgogne : les cahiers des charges, d'après « Premier cru » (Wikipédia, décembre 2026). Champagne : la DGCCRF.
 * Les crus classés du Bordelais classent des châteaux, pas des AOC : ils n'y sont pas.
 */
const premiers = new Set(
	[
		'Chablis',
		'Fixin', 'Gevrey-Chambertin', 'Morey-Saint-Denis', 'Chambolle-Musigny', 'Vougeot', 'Vosne-Romanée', 'Nuits-Saint-Georges',
		'Ladoix', 'Pernand-Vergelesses', 'Aloxe-Corton', 'Savigny-lès-Beaune', 'Beaune', 'Pommard', 'Volnay', 'Monthélie', 'Auxey-Duresses',
		'Meursault', 'Blagny', 'Puligny-Montrachet', 'Chassagne-Montrachet', 'Saint-Aubin', 'Santenay', 'Maranges',
		'Rully', 'Mercurey', 'Givry', 'Montagny',
		'Pouilly-Fuissé', 'Pouilly-Loché', 'Pouilly-Vinzelles',
		'Champagne'
	].map(appellationKey)
);

/** Un grand cru est souvent une AOC à lui seul. Il se range pourtant sous son village, parfois sous plusieurs. */
const villages: readonly { rank: 'grand' | 'premier'; of: readonly string[]; crus: readonly string[] }[] = [
	{ rank: 'grand', of: ['Chablis'], crus: ['Chablis Grand Cru'] },
	{
		rank: 'grand', of: ['Gevrey-Chambertin'],
		crus: [
			'Chambertin', 'Chambertin-Clos de Bèze', 'Chapelle-Chambertin', 'Charmes-Chambertin', 'Griotte-Chambertin', 'Latricières-Chambertin',
			'Mazis-Chambertin', 'Mazoyères-Chambertin', 'Ruchottes-Chambertin'
		]
	},
	{ rank: 'grand', of: ['Morey-Saint-Denis'], crus: ['Clos de la Roche', 'Clos Saint-Denis', 'Clos des Lambrays', 'Clos de Tart'] },
	{ rank: 'grand', of: ['Chambolle-Musigny', 'Morey-Saint-Denis'], crus: ['Bonnes-Mares'] },
	{ rank: 'grand', of: ['Chambolle-Musigny'], crus: ['Musigny'] },
	{ rank: 'grand', of: ['Vougeot'], crus: ['Clos de Vougeot'] },
	{
		rank: 'grand', of: ['Vosne-Romanée'],
		crus: ['Échezeaux', 'Grands-Échezeaux', 'Richebourg', 'Romanée-Conti', 'La Romanée', 'Romanée-Saint-Vivant', 'La Tâche', 'La Grande Rue']
	},
	{ rank: 'grand', of: ['Aloxe-Corton', 'Ladoix', 'Pernand-Vergelesses'], crus: ['Corton', 'Corton-Charlemagne'] },
	{ rank: 'grand', of: ['Aloxe-Corton', 'Pernand-Vergelesses'], crus: ['Charlemagne'] },
	{ rank: 'grand', of: ['Puligny-Montrachet', 'Chassagne-Montrachet'], crus: ['Montrachet', 'Bâtard-Montrachet'] },
	{ rank: 'grand', of: ['Puligny-Montrachet'], crus: ['Chevalier-Montrachet', 'Bienvenues-Bâtard-Montrachet'] },
	{ rank: 'grand', of: ['Chassagne-Montrachet'], crus: ['Criots-Bâtard-Montrachet'] },
	{ rank: 'grand', of: ['Coteaux du Layon'], crus: ['Quarts de Chaume'] },
	{ rank: 'premier', of: ['Coteaux du Layon'], crus: ['Coteaux du Layon 1er Cru Chaume'] },
	{ rank: 'grand', of: ['Saint-Émilion'], crus: ['Saint-Émilion Grand Cru'] },
	{ rank: 'grand', of: ['Banyuls'], crus: ['Banyuls Grand Cru'] }
];
interface Standing {
	rank: CruRank;
	/** Les AOC où il se range. */
	of: readonly string[];
}
const standings = new Map<string, Standing>();
for (const { rank, of, crus } of villages) for (const cru of crus) standings.set(appellationKey(cru), { rank, of: of.map(appellationKey) });

/** La place d'un cru dans la hiérarchie. Rien pour une AOC ordinaire. */
export function standingOf({ name, within }: Pick<Appellation, 'name' | 'within'>): Standing | undefined {
	if (!within) return standings.get(appellationKey(name));
	return { rank: /grand cru/i.test(within) ? 'grand' : 'cru', of: [appellationKey(within)] };
}

/** Les AOC sous lesquelles un cru se range. */
export function parentsOf(atlas: Pick<Atlas, 'appellations'>, entry: Appellation): Appellation[] {
	const parents = standingOf(entry)?.of ?? [];
	return parents.flatMap((key) => atlas.appellations.find((other) => !other.within && appellationKey(other.name) === key) ?? []);
}

export interface CruGroup {
	rank: CruRank;
	title: string;
	/** Vide : l'AOC a des crus de ce rang, mais personne ne nous a encore donné leurs noms. */
	entries: readonly Appellation[];
}

/** Les crus d'une AOC, du plus grand au plus simple. `area` : seulement ceux de cette sous-région. */
export function cruGroups(atlas: Pick<Atlas, 'appellations'>, { name, within }: Appellation, area?: string): CruGroup[] {
	if (within) return [];
	const key = appellationKey(name);
	const children = atlas.appellations.filter((entry) => (!area || entry.area === area) && standingOf(entry)?.of.includes(key));
	const isRanked = (rank: CruRank) => (rank === 'premier' && premiers.has(key)) || (rank === 'grand' && key === appellationKey('Champagne'));
	return (['grand', 'premier', 'cru'] as const).flatMap((rank) => {
		const entries = children.filter((entry) => standingOf(entry)!.rank === rank);
		return entries.length || isRanked(rank) ? [{ rank, title: (rank === 'cru' && ownNames[name]) || groupNames[rank], entries }] : [];
	});
}
