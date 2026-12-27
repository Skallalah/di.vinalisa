import { appellationKey, normalizeGrape } from './collection.ts';
import { regionSlug, type BottleStyle, type RegionGuide } from './region-guide.ts';
import type { RegionName } from './regions.ts';
import type { Wine } from './wine.ts';

export type Point = readonly [number, number];
/** Gauche, haut, droite, bas. */
export type Bounds = readonly [number, number, number, number];

export interface WineShare {
	style: BottleStyle;
	/** Sa part de la production. Absente quand on sait seulement que ce vin existe. */
	percent?: number;
}
interface Outline {
	slug: string;
	name: string;
	anchor: Point;
	box: Bounds;
	path: string;
}
export interface Area extends Outline {
	text?: string;
	grapes?: readonly string[];
}
export interface Appellation extends Partial<Pick<Outline, 'anchor' | 'box' | 'path'>> {
	slug: string;
	name: string;
	/** Sa sous-région. Absente pour une appellation qui couvre toute la région. */
	area?: string;
	/** `area` : elle couvre l'essentiel de sa sous-région. */
	level: 'regional' | 'area' | 'local' | 'grand-cru' | 'cru';
	/** L'AOC que ce cru complète : « Alsace Grand Cru » pour Brand. */
	within?: string;
	wines?: readonly WineShare[];
	grapes?: readonly string[];
	climate?: string;
	soils?: string;
	surface?: { hectares: number; year?: number };
	note?: string;
}
/** La carte d'une région, tracée par scripts/atlas/trace.py. */
export interface Atlas {
	name: string;
	/** Combien de mètres vaut une unité. */
	unit: number;
	box: Bounds;
	/** Le coin de la carte dans la France entière, en kilomètres. */
	origin: Point;
	/** Les affluents de la région ; les fleuves sont sur le fond commun. */
	rivers: string;
	cities: readonly { name: string; at: Point }[];
	areas: readonly Area[];
	appellations: readonly Appellation[];
}

/** La France entière et ses voisins, en kilomètres. */
export interface Ground {
	box: Bounds;
	france: string;
	abroad: string;
	departments: string;
	rivers: string;
}
/** Ce que l'on découvre en s'approchant d'une sous-région, dans le repère de la carte de sa région. */
export interface AtlasDetails {
	/** Les vraies vignes de chaque AOC. */
	vines: Readonly<Record<string, string>>;
	villages: readonly { name: string; at: Point }[];
}

export type Place =
	| { kind: 'region' }
	| { kind: 'area'; area: Area }
	| { kind: 'appellation'; area?: Area; appellation: Appellation };

/** Le dossier des appellations qui n'ont pas de sous-région. */
export const regionalFolder = 'aoc';

export function findPlace(atlas: Atlas, path: string): Place | undefined {
	const [folder, slug] = path.split('/').filter(Boolean);
	if (!folder) return { kind: 'region' };
	const area = atlas.areas.find((entry) => entry.slug === folder);
	if (!area && folder !== regionalFolder) return;
	if (!slug) return area && { kind: 'area', area };
	const appellation = atlas.appellations.find((entry) => entry.slug === slug && entry.area === area?.slug);
	return appellation && { kind: 'appellation', area, appellation };
}

export const appellationPath = ({ area, slug }: Pick<Appellation, 'area' | 'slug'>) => `${area ?? regionalFolder}/${slug}`;

export function placeHref(region: RegionName, place: Place) {
	const root = `/regions/${regionSlug(region)}`;
	return place.kind === 'region' ? root : `${root}/${place.kind === 'area' ? place.area.slug : appellationPath(place.appellation)}`;
}

/** De la région au lieu où l'on est. */
export function stepsTo(region: RegionName, place: Place): { name: string; href: string }[] {
	const steps = [{ name: region as string, href: placeHref(region, { kind: 'region' }) }];
	if (place.kind !== 'region' && place.area) steps.push({ name: place.area.name, href: placeHref(region, { kind: 'area', area: place.area }) });
	if (place.kind === 'appellation') steps.push({ name: place.appellation.name, href: placeHref(region, place) });
	return steps;
}

/** Les mêmes informations pour une région, une sous-région et une AOC. */
export interface PlaceFacts {
	text?: string;
	wines: readonly WineShare[];
	grapes: readonly string[];
	climate?: string;
	soils?: string;
	hectares?: number;
}

const styleOrder: readonly BottleStyle[] = ['red', 'white', 'rose', 'sparkling', 'sweet'];

function rank(values: Iterable<string>) {
	const counts = new Map<string, number>();
	for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
	return [...counts].sort((a, b) => b[1] - a[1]).map(([value]) => value);
}

const isOwn = ({ within }: Appellation) => !within;

function gather(appellations: readonly Appellation[]): PlaceFacts {
	const styles = new Set(appellations.flatMap(({ wines = [] }) => wines.map(({ style }) => style)));
	const own = appellations.filter(isOwn);
	const hectares = own.reduce((sum, { surface }) => sum + (surface?.hectares ?? 0), 0);
	return {
		wines: styleOrder.filter((style) => styles.has(style)).map((style) => ({ style })),
		grapes: rank(own.flatMap(({ grapes = [] }) => grapes.map(normalizeGrape))).slice(0, 8),
		climate: rank(own.flatMap(({ climate }) => climate ?? []))[0],
		soils: rank(own.flatMap(({ soils }) => soils ?? [])).slice(0, 2).join(' ; ') || undefined,
		hectares: hectares || undefined
	};
}

export const appellationsOf = (atlas: Atlas, area: Pick<Area, 'slug'>) => atlas.appellations.filter((entry) => entry.area === area.slug);

export function areaFacts(atlas: Atlas, area: Area): PlaceFacts {
	const own = appellationsOf(atlas, area);
	// Une zone sans AOC à elle, comme la Montagne de Reims, porte celle de toute la région.
	const facts = gather(own.some(isOwn) ? own : atlas.appellations.filter(({ level, within }) => level === 'regional' && !within));
	return {
		...facts,
		text: area.text,
		grapes: area.grapes?.length ? area.grapes.map(normalizeGrape) : facts.grapes,
		hectares: own.some(isOwn) ? facts.hectares : undefined
	};
}

export function regionFacts(atlas: Atlas, guide: RegionGuide): PlaceFacts {
	const facts = gather(atlas.appellations);
	return {
		...facts,
		wines: guide.production?.map(({ style, percent }) => ({ style, percent })) ?? facts.wines,
		climate: guide.climate ?? facts.climate,
		soils: guide.soils ?? facts.soils
	};
}

export const appellationFacts = ({ wines = [], grapes = [], climate, soils, surface, note }: Appellation): PlaceFacts => ({
	text: note,
	wines,
	grapes: grapes.map(normalizeGrape),
	climate,
	soils,
	hectares: surface?.hectares
});

export interface AppellationList {
	title?: string;
	/** Vrai quand ses entrées sont numérotées sur la carte. */
	isNumbered: boolean;
	entries: readonly Appellation[];
}

/** Les numéros suivent la route : du nord au sud, ou d'ouest en est, selon la forme du vignoble. */
function alongTheRoad(entries: readonly Appellation[]) {
	const placed = entries.filter(({ anchor }) => anchor);
	const spanOf = (axis: 0 | 1) => {
		const values = placed.map(({ anchor }) => anchor![axis]);
		return Math.max(...values) - Math.min(...values);
	};
	const axis = placed.length && spanOf(0) > spanOf(1) ? 0 : 1;
	return entries.toSorted((a, b) => (a.anchor?.[axis] ?? Infinity) - (b.anchor?.[axis] ?? Infinity));
}

/** Les AOC à lister à un niveau : d'abord celles que la carte numérote, puis celles qui les recouvrent. */
export function appellationLists(atlas: Atlas, area?: Area): AppellationList[] {
	const local = atlas.appellations.filter((entry) => entry.area === area?.slug);
	// Une zone sans AOC à elle, comme la Montagne de Reims, porte celles de toute la région.
	const own = local.length ? local : atlas.appellations.filter(({ level }) => level === 'regional');
	const pick = (level: Appellation['level']) => own.filter((entry) => entry.level === level);
	const areCrus = own.some(({ level, within }) => within && level === 'local');
	return [
		{ title: areCrus ? (atlas.name === 'Alsace' ? 'Grands crus' : 'Crus') : undefined, isNumbered: true, entries: alongTheRoad(pick('local')) },
		{ title: 'Grands crus', isNumbered: false, entries: alongTheRoad(pick('grand-cru')) },
		{ title: 'Crus', isNumbered: false, entries: alongTheRoad(pick('cru')) },
		{ title: 'Dans toute la sous-région', isNumbered: false, entries: pick('area') },
		{ title: 'Dans toute la région', isNumbered: false, entries: pick('regional') }
	].filter(({ entries }) => entries.length);
}

// ---- À l'écran ----

interface Size {
	width: number;
	height: number;
}
export interface Frame {
	x: number;
	y: number;
	scale: number;
}
export interface Margin {
	top: number;
	side: number;
	bottom: number;
}

/** L'agrandissement et le décalage qui montrent un lieu entier. `closest` : au-delà, il n'y aurait plus rien autour. */
export function frameBox([left, top, right, bottom]: Bounds, view: Size, margin: Margin, closest = Infinity): Frame {
	const [width, height] = [view.width - 2 * margin.side, view.height - margin.top - margin.bottom];
	const scale = Math.min(width / Math.max(right - left, 1e-6), height / Math.max(bottom - top, 1e-6), closest);
	return {
		scale,
		x: view.width / 2 - ((left + right) / 2) * scale,
		y: margin.top + height / 2 - ((top + bottom) / 2) * scale
	};
}

/** Un cadre du fond commun, dans le repère d'une région. */
export function groundBox({ origin: [x, y], unit }: Pick<Atlas, 'origin' | 'unit'>, [left, top, right, bottom]: Bounds): Bounds {
	const scale = 1000 / unit;
	return [(left - x) * scale, (top - y) * scale, (right - x) * scale, (bottom - y) * scale];
}

export const toScreen = ([x, y]: Point, frame: Frame) => ({ x: x * frame.scale + frame.x, y: y * frame.scale + frame.y });

type Rect = [left: number, top: number, right: number, bottom: number];
const around = ({ x, y }: { x: number; y: number }, { width, height }: Size): Rect => [x - width / 2, y - height / 2, x + width / 2, y + height / 2];
const overlap = (a: Rect, b: Rect) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

/**
 * Où poser l'étiquette de chaque vignoble : dessus s'il la contient, sinon tout autour, à la place libre la plus proche.
 * `taken` : ce qui est déjà posé et ne bouge pas, comme les bouteilles.
 */
export function placeLabels<T extends { anchor: Point; box: Bounds } & Size>(places: readonly T[], taken: readonly ({ x: number; y: number } & Size)[], frame: Frame, view: Size) {
	const grounds = places.map(({ box: [left, top, right, bottom] }): Rect => [left * frame.scale + frame.x, top * frame.scale + frame.y, right * frame.scale + frame.x, bottom * frame.scale + frame.y]);
	const fixed = taken.map((item) => around(item, item));
	const placed: Rect[] = [];
	const threads: Point[] = [];
	const threadOf = (from: { x: number; y: number }, to: { x: number; y: number }) =>
		Array.from({ length: 12 }, (_, step): Point => [from.x + ((to.x - from.x) * step) / 12, from.y + ((to.y - from.y) * step) / 12]);
	const isInside = ([x, y]: Point, rect: Rect) => x > rect[0] && x < rect[2] && y > rect[1] && y < rect[3];
	return places.map((place, index) => {
		const at = toScreen(place.anchor, frame);
		const own = grounds[index];
		const isRoomy = own[2] - own[0] > place.width * 1.15 && own[3] - own[1] > place.height * 1.5;
		const spots = [at];
		for (const distance of [10, 24, 42, 64, 90, 120])
			for (const [across, down] of [[1, 0], [-1, 0], [0, -1], [0, 1], [0.8, -0.8], [-0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]])
				spots.push({ x: at.x + across * (place.width / 2 + distance), y: at.y + down * (place.height / 2 + distance) });
		let best = { cost: Infinity, spot: at };
		for (const spot of spots) {
			const rect = around(spot, place);
			if (rect[0] < 3 || rect[1] < 3 || rect[2] > view.width - 3 || rect[3] > view.height - 3) continue;
			const area = place.width * place.height;
			let cost = Math.hypot(spot.x - at.x, spot.y - at.y) / 60;
			for (const other of [...fixed, ...placed]) cost += (overlap([rect[0] - 4, rect[1] - 4, rect[2] + 4, rect[3] + 4], other) / area) * 30;
			for (const [other, ground] of grounds.entries()) {
				if (other === index && isRoomy) continue;
				const size = Math.max(1, (ground[2] - ground[0]) * (ground[3] - ground[1]));
				cost += (overlap(rect, ground) / Math.min(area, size)) * 1.6;
			}
			// Un trait qui passe sous une autre étiquette ne se suit plus.
			for (const point of threadOf(at, spot)) if (placed.some((other) => isInside(point, other))) cost += 0.5;
			for (const point of threads) if (isInside(point, rect)) cost += 0.5;
			if (cost < best.cost) best = { cost, spot };
		}
		placed.push(around(best.spot, place));
		threads.push(...threadOf(at, best.spot));
		return { ...place, at, ...best.spot };
	});
}

/** Écarte des étiquettes qui se recouvrent, au plus court, en les gardant dans le cadre. Une bouteille, fixe, ne bouge pas. */
export function spreadLabels<T extends { x: number; y: number; isFixed?: boolean } & Size>(labels: readonly T[], view: Size, gap = 2): T[] {
	const spread = labels.map((label) => ({ ...label }));
	const hold = (value: number, half: number, size: number) => Math.min(size - half - 3, Math.max(half + 3, value));
	for (let round = 0; round < 500; round++) {
		let isSettled = true;
		for (const [index, a] of spread.entries())
			for (const b of spread.slice(index + 1)) {
				const across = (a.width + b.width) / 2 + gap - Math.abs(a.x - b.x);
				const down = (a.height + b.height) / 2 + gap - Math.abs(a.y - b.y);
				if (across <= 0.2 || down <= 0.2 || (a.isFixed && b.isFixed)) continue;
				const [mine, yours] = a.isFixed ? [0, 1] : b.isFixed ? [1, 0] : [0.5, 0.5];
				isSettled = false;
				// À égalité, l'ordre de la liste décide : le résultat ne dépend pas du hasard.
				if (across < down) {
					const push = across * (a.x <= b.x ? 1 : -1);
					a.x -= push * mine;
					b.x += push * yours;
				} else {
					const push = down * (a.y <= b.y ? 1 : -1);
					a.y -= push * mine;
					b.y += push * yours;
				}
			}
		for (const label of spread) {
			if (label.isFixed) continue;
			label.x = hold(label.x, label.width / 2, view.width);
			label.y = hold(label.y, label.height / 2, view.height);
		}
		if (isSettled) break;
	}
	return spread;
}

/** Écarte les bouteilles qui se recouvrent, vers les côtés seulement : leur hauteur dit encore où elles sont. */
export function standBottles<T extends { x: number; y: number }>(spots: readonly T[], size: Size, width: number): T[] {
	const stood = spots.map((spot) => ({ ...spot }));
	const clamp = (x: number) => Math.min(width - size.width / 2, Math.max(size.width / 2, x));
	for (const spot of stood) spot.x = clamp(spot.x);
	for (let round = 0; round < 200; round++) {
		let isSettled = true;
		for (const [index, a] of stood.entries())
			for (const b of stood.slice(index + 1)) {
				if (Math.abs(a.y - b.y) >= size.height) continue;
				const overlap = size.width - Math.abs(a.x - b.x);
				if (overlap <= 0.1) continue;
				isSettled = false;
				const [west, east] = a.x <= b.x ? [a, b] : [b, a];
				west.x = clamp(west.x - overlap / 2);
				east.x = clamp(east.x + overlap / 2);
			}
		if (isSettled) break;
	}
	return stood;
}

/** Mes bouteilles à montrer à ce niveau. Sans AOC connue, une bouteille n'apparaît que sur la région, sans repère. */
export function bottlesIn(atlas: Atlas, place: Place, wines: readonly Wine[]): { wine: Wine; at?: Point }[] {
	const known = new Map(atlas.appellations.filter(isOwn).map((entry) => [appellationKey(entry.name), entry]));
	return wines.flatMap((wine) => {
		const appellation = wine.appellation ? known.get(appellationKey(wine.appellation)) : undefined;
		const isHere =
			place.kind === 'region' ||
			(place.kind === 'area' ? appellation?.area === place.area.slug : appellation !== undefined && appellation === place.appellation);
		return isHere ? [{ wine, at: appellation?.anchor }] : [];
	});
}
