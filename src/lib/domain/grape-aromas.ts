import { aromaFamiliesOf, findAroma, type Aroma } from './aromas.ts';
import { grapeProfiles } from './library.ts';
import type { RegionName } from './regions.ts';
import type { TastingNote } from './tasting-note.ts';
import type { WineColor } from './wine.ts';

/**
 * Les arômes que l'on attend d'un cépage, les plus typiques d'abord.
 * Sources, cépage par cépage, dans docs/aromes.md. Un cépage sans source sûre n'y est pas : il n'annonce rien.
 */
const typical: Readonly<Record<string, readonly string[]>> = {
	Merlot: ['mure', 'cerise', 'pruneau', 'confiture'],
	'Cabernet Sauvignon': ['cassis', 'cedre', 'tabac', 'poivron-vert'],
	'Cabernet franc': ['framboise', 'cerise', 'violette', 'reglisse'],
	'Pinot noir': ['cerise', 'framboise', 'fraise', 'violette', 'champignon'],
	Gamay: ['fraise', 'framboise'],
	Meunier: ['framboise', 'groseille', 'prune', 'fumee'],
	Nielluccio: ['fraise', 'violette', 'prune', 'groseille', 'tabac'],
	Sciaccarello: ['groseille', 'framboise', 'mure', 'poivre', 'cassis'],
	Grenache: ['cerise', 'poivre', 'figue', 'cacao'],
	Syrah: ['violette', 'cassis', 'reglisse', 'poivre'],
	Carignan: ['mure', 'myrtille', 'cerise'],
	Mourvèdre: ['mure', 'myrtille', 'gibier', 'framboise'],
	Cinsault: ['fraise', 'framboise', 'rose'],
	Trousseau: ['poivre'],
	Malbec: ['mure', 'myrtille', 'cerise', 'amande'],
	Tannat: ['framboise', 'cannelle', 'tabac'],
	Négrette: ['violette', 'reglisse', 'fraise'],
	'Fer servadou': ['cassis', 'framboise'],
	Duras: ['poivre'],
	Mondeuse: ['cerise'],
	Riesling: ['agrumes-confits', 'peche', 'hydrocarbure', 'pierre-a-fusil', 'abricot'],
	Gewurztraminer: ['rose', 'litchi', 'pamplemousse'],
	'Pinot gris': ['abricot', 'peche', 'fumee'],
	Muscat: ['rose'],
	'Muscat à petits grains': ['rose'],
	Sémillon: ['miel', 'cire', 'acacia', 'noisette'],
	'Sauvignon blanc': ['pamplemousse', 'buis', 'genet', 'herbe-coupee', 'passion'],
	Muscadelle: ['chevrefeuille', 'acacia'],
	Chardonnay: ['poire', 'peche', 'noisette', 'beurre', 'miel', 'brioche'],
	Aligoté: ['citron', 'pomme-verte', 'acacia', 'noisette'],
	Vermentino: ['amande', 'pomme-verte'],
	Savagnin: ['noix', 'amande', 'noisette'],
	Jacquère: ['pierre-a-fusil', 'poire', 'pomme-verte', 'peche'],
	Altesse: ['beurre', 'pain-grille'],
	Roussanne: ['miel', 'abricot', 'poire', 'acacia', 'coing'],
	Marsanne: ['noisette'],
	Viognier: ['abricot', 'peche', 'mangue'],
	Clairette: ['pomme-verte'],
	Bourboulenc: ['amande', 'pomme-verte', 'vanille'],
	'Grenache blanc': ['melon', 'coing'],
	'Chenin blanc': ['miel', 'coing', 'acacia', 'peche', 'cannelle'],
	'Melon de Bourgogne': ['pierre-a-fusil'],
	'Petit manseng': ['peche'],
	'Gros manseng': ['abricot', 'coing'],
	'Len de l’el': ['pomme-verte', 'poire']
};

const isOf = (color: WineColor) => {
	const ids = new Set(aromaFamiliesOf(color).flatMap(({ aromas }) => aromas.map(({ id }) => id)));
	return (id: string) => ids.has(id);
};
const known: Record<WineColor, (id: string) => boolean> = { red: isOf('red'), white: isOf('white') };

/** Nos infographies d'abord, quand elles décrivent ce cépage dans cette région. */
export function aromasOfGrape(name: string, color: WineColor, region?: RegionName): string[] {
	const climate = grapeProfiles[name]?.climates.find(({ regions }) => region && regions.includes(region));
	const published = climate?.aromas.map(({ id }) => id).filter(known[color]) ?? [];
	return (published.length > 2 ? published : (typical[name] ?? [])).filter(known[color]);
}

export interface Marker extends Partial<Pick<Aroma, 'id'>> {
	label: string;
	/** Je l'ai déjà noté dans un vin d'ici. */
	isNoted: boolean;
}

/** Autant que l'œil en retient : trois rangs de trois. */
const markerCount = 9;

/** Les arômes attendus dans les vins d'un lieu, d'après ses cépages, puis ceux que j'y ai trouvés en plus. */
export function markersOf(
	grapes: readonly { name: string; percent?: number }[],
	color: WineColor,
	notes: readonly Pick<TastingNote, 'color' | 'aromas' | 'customAromas'>[],
	region?: RegionName
): Marker[] {
	const weights = new Map<string, number>();
	for (const [rank, { name, percent }] of grapes.entries())
		for (const [place, id] of aromasOfGrape(name, color, region).entries())
			weights.set(id, (weights.get(id) ?? 0) + (percent ?? 40 / (rank + 1)) / (place + 2));
	const mine = notes.filter((note) => note.color === color);
	const noted = new Set(mine.flatMap(({ aromas }) => aromas));
	const expected = [...weights].sort((a, b) => b[1] - a[1]).slice(0, markerCount).map(([id]) => id);
	const extra = [...noted].filter((id) => !expected.includes(id));
	return [
		...[...expected, ...extra].flatMap((id) => {
			const aroma = findAroma(id);
			return aroma ? [{ id, label: aroma.label, isNoted: noted.has(id) }] : [];
		}),
		...[...new Set(mine.flatMap(({ customAromas }) => customAromas))].map((label) => ({ label, isNoted: true }))
	];
}
export const describedGrapes = Object.keys(typical);
