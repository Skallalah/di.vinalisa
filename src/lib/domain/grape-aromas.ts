import { aromaFamiliesOf, findAroma, type Aroma } from './aromas.ts';
import { grapeProfiles } from './library.ts';
import type { RegionName } from './regions.ts';
import type { TastingNote } from './tasting-note.ts';
import type { WineColor } from './wine.ts';

/** Un dessin de nos infographies réunit parfois plusieurs arômes : « Framboise, fraise, cerise ». Ici, chacun a le sien. */
const drawn: Readonly<Record<string, readonly string[]>> = {
	'Framboise, fraise, cerise': ['framboise', 'fraise', 'cerise'],
	Cassis: ['cassis'],
	'Cerise noire, mûre, prune': ['cerise', 'mure', 'prune'],
	'Champignon, truffe': ['champignon', 'truffe']
};

const isOf = (color: WineColor) => {
	const ids = new Set(aromaFamiliesOf(color).flatMap(({ aromas }) => aromas.map(({ id }) => id)));
	return (id: string) => ids.has(id);
};
const known: Record<WineColor, (id: string) => boolean> = { red: isOf('red'), white: isOf('white') };

/** Les arômes que nos infographies donnent à ce cépage dans cette région. Rien, s'il n'y en a pas : on n'en ajoute aucun. */
export function aromasOfGrape(name: string, color: WineColor, region: RegionName): string[] {
	const climate = grapeProfiles[name]?.climates.find(({ regions }) => regions.includes(region));
	return climate?.aromas.flatMap(({ id, label }) => drawn[label] ?? [id]).filter(known[color]) ?? [];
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
	region: RegionName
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
