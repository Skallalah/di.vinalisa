import type { Appellation } from './atlas.ts';
import { appellationKey } from './collection.ts';

export type CruRank = 'premier' | 'grand';
export const cruNames: Record<CruRank, string> = { premier: 'Premier cru', grand: 'Grand cru' };

/**
 * Les AOC dont certaines parcelles, ou certaines communes, portent la mention « premier cru ».
 * Bourgogne : les listes des cahiers des charges, reprises par « Premier cru » (Wikipédia, décembre 2026), Pouilly-Loché et
 * Pouilly-Vinzelles compris depuis 2024. Champagne : 42 communes en premier cru et 17 en grand cru, d'après la DGCCRF.
 * Loire : le premier cru Chaume. Les crus classés du Bordelais classent des châteaux, pas des AOC : ils n'y sont pas.
 */
const premiers = new Set(
	[
		'Chablis',
		'Fixin', 'Gevrey-Chambertin', 'Morey-Saint-Denis', 'Chambolle-Musigny', 'Vougeot', 'Vosne-Romanée', 'Nuits-Saint-Georges',
		'Ladoix', 'Pernand-Vergelesses', 'Aloxe-Corton', 'Savigny-lès-Beaune', 'Beaune', 'Pommard', 'Volnay', 'Monthélie', 'Auxey-Duresses',
		'Meursault', 'Blagny', 'Puligny-Montrachet', 'Chassagne-Montrachet', 'Saint-Aubin', 'Santenay', 'Maranges',
		'Rully', 'Mercurey', 'Givry', 'Montagny',
		'Pouilly-Fuissé', 'Pouilly-Loché', 'Pouilly-Vinzelles',
		'Coteaux du Layon 1er Cru Chaume',
		'Champagne'
	].map(appellationKey)
);
/** Les grands crus que leur nom ne dit pas. */
const grands = new Set(['Quarts de Chaume', 'Champagne'].map(appellationKey));

/** Les crus sous lesquels une AOC existe, le plus grand d'abord. */
export function cruRanks({ name, level, within }: Pick<Appellation, 'name' | 'level' | 'within'>): CruRank[] {
	const key = appellationKey(name);
	const isGrand = level === 'grand-cru' || /grand cru/i.test(name) || /grand cru/i.test(within ?? '') || grands.has(key);
	return [...(isGrand ? (['grand'] as const) : []), ...(premiers.has(key) ? (['premier'] as const) : [])];
}
