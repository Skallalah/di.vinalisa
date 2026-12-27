import { appellationPoints } from '../map/appellations.ts';
import { mapSize, regionShapes } from '../map/france.ts';
import { appellationKey, normalizeRegion } from './collection.ts';
import { regionGuides } from './region-guide.ts';
import { regionNames, type RegionName } from './regions.ts';
import type { Wine } from './wine.ts';

interface Size {
	width: number;
	height: number;
}
interface Spot {
	x: number;
	y: number;
}
export const bottleSize: Size = { width: 44, height: 100 };
const margin = { top: 88, side: 30, bottom: 26 };

const boundsOf = (region: RegionName) => regionShapes.find(({ name }) => name === region)!.bounds;

export interface Frame extends Spot {
	scale: number;
}
/** L'agrandissement et le décalage qui montrent une région entière, avec la place d'une bouteille debout au nord. */
export function frameRegion(region: RegionName, box: Size): Frame {
	const [left, top, right, bottom] = boundsOf(region);
	const [width, height] = [box.width - 2 * margin.side, box.height - margin.top - margin.bottom];
	const scale = Math.min(width / (right - left), height / (bottom - top));
	return {
		scale,
		x: box.width / 2 - ((left + right) / 2) * scale,
		y: margin.top + height / 2 - ((top + bottom) / 2) * scale
	};
}
/** La France entière. */
export function frameCountry(box: Size): Frame {
	const scale = Math.min(box.width / mapSize.width, box.height / mapSize.height) * 1.1;
	return { scale, x: box.width / 2 - 290 * scale, y: box.height / 2 - 260 * scale };
}

/** Écarte les bouteilles qui se recouvrent, vers les côtés seulement : leur hauteur dit encore où elles sont. */
export function standBottles<T extends Spot>(spots: readonly T[], size: Size, width: number): T[] {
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

export interface PlacedBottle extends Spot {
	wine: Wine;
	/** Le point exact de son AOC. Absent quand elle n'en a pas : elle se tient au milieu de la région. */
	anchor?: Spot;
}

/** Pose chaque bouteille à sa place dans un cadrage donné. Un vin sans région connue n'est pas placé. */
export function placeBottles(wines: readonly Wine[], { scale, x, y }: Frame, width: number, size = bottleSize): PlacedBottle[] {
	const toScreen = ([px, py]: readonly [number, number]): Spot => ({ x: px * scale + x, y: py * scale + y });
	const spots = wines.flatMap((wine) => {
		const region = regionNames.find((name) => name === normalizeRegion(wine.region ?? ''));
		const point = wine.appellation ? appellationPoints[appellationKey(wine.appellation)] : undefined;
		if (point) return [{ wine, anchor: toScreen(point), ...toScreen(point) }];
		if (!region) return [];
		const [left, top, right, bottom] = boundsOf(region);
		return [{ wine, ...toScreen([(left + right) / 2, (top + bottom) / 2]) }];
	});
	return standBottles(spots, size, width).sort((a, b) => a.y - b.y);
}

/** Les AOC de la fiche, à piquer sur la carte. */
export const pinsOf = (region: RegionName, { scale, x, y }: Frame) =>
	regionGuides[region].appellations
		.flatMap(({ names }) => names)
		.flatMap((name) => {
			const point = appellationPoints[appellationKey(name)];
			return point ? [{ name, x: point[0] * scale + x, y: point[1] * scale + y }] : [];
		});
