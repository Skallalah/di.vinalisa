/** Où se trouve la carte : un point (x, y) de la carte s'affiche à `view.x + x * view.scale`. */
export type MapView = { x: number; y: number; scale: number };
export type Box = { width: number; height: number };
/** Un ou deux doigts : leur milieu, et leur écart. */
export type Grip = { x: number; y: number; spread: number };
export type LabelBox = { left: number; top: number; right: number; bottom: number };

const country = { left: 32, top: 0, right: 544, bottom: 524 };
const closest = 7;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function showCountry({ width, height }: Box): MapView {
	const scale = Math.min(width / (country.right - country.left), (height * 0.94) / (country.bottom - country.top));
	return {
		scale,
		x: width / 2 - ((country.left + country.right) / 2) * scale,
		y: height / 2 - ((country.top + country.bottom) / 2) * scale
	};
}

/** La région à gauche, à la même distance que dans la collection ; la droite reste libre pour ses chiffres. */
export function approachRegion(box: Box, [left, top, right, bottom]: readonly number[]): MapView {
	const wanted = Math.min((box.width * 0.44) / (right - left), (box.height * 0.42) / (bottom - top));
	const fit = showCountry(box).scale;
	const scale = clamp(wanted, fit * 1.1, fit * 2.5);
	return { scale, x: box.width * 0.26 - ((left + right) / 2) * scale, y: box.height * 0.45 - ((top + bottom) / 2) * scale };
}

/** Un bord de la carte ne quitte pas le bord du cadre ; plus petite que lui, elle s'y centre. */
function hold(offset: number, start: number, end: number, scale: number, size: number) {
	const [low, high] = [size - end * scale, -start * scale];
	return low > high ? (low + high) / 2 : clamp(offset, low, high);
}

export function moveView(view: MapView, from: Grip, to: Grip, box: Box): MapView {
	const fit = showCountry(box).scale;
	const scale = clamp(view.scale * (to.spread / from.spread), fit, fit * closest);
	const ratio = scale / view.scale;
	return {
		scale,
		x: hold(to.x - (from.x - view.x) * ratio, country.left, country.right, scale, box.width),
		y: hold(to.y - (from.y - view.y) * ratio, country.top, country.bottom, scale, box.height)
	};
}

/** Garde les étiquettes dans l'ordre, sauf celles qui en recouvriraient une déjà posée. */
export function withoutOverlap<Label extends LabelBox>(labels: readonly Label[]): Label[] {
	const kept: Label[] = [];
	for (const label of labels) {
		const isFree = kept.every(
			(other) => label.right <= other.left || label.left >= other.right || label.bottom <= other.top || label.top >= other.bottom
		);
		if (isFree) kept.push(label);
	}
	return kept;
}

export interface Limits {
	box: Box;
	/** Ce que l'on peut regarder : le milieu de l'écran n'en sort pas. */
	bounds: readonly [number, number, number, number];
	farthest: number;
	closest: number;
}

/** Le même geste sur une carte qui n'a pas de bord : la France entière reste toujours à portée de doigts. */
export function moveWithin(view: MapView, from: Grip, to: Grip, { box, bounds: [left, top, right, bottom], farthest, closest }: Limits): MapView {
	const scale = clamp(view.scale * (to.spread / from.spread), farthest, closest);
	const ratio = scale / view.scale;
	const follow = (offset: number, start: number, end: number, low: number, high: number, middle: number) =>
		middle - clamp((middle - (end - (start - offset) * ratio)) / scale, low, high) * scale;
	return {
		scale,
		x: follow(view.x, from.x, to.x, left, right, box.width / 2),
		y: follow(view.y, from.y, to.y, top, bottom, box.height / 2)
	};
}
