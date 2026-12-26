import type { Scale } from './robe.ts';

/**
 * Géométrie de la goutte : une branche par sensation, la première en haut,
 * dans le sens horaire. Le bord extérieur est à 1 du centre.
 */
const innerRadius = 0.28;

export const radiusOf = (value: number) => innerRadius + ((value - 1) / 4) * (1 - innerRadius);

const angleOf = (axis: number, count: number) => (axis / count) * Math.PI * 2 - Math.PI / 2;

export function pointAt(axis: number, count: number, radius: number) {
	const angle = angleOf(axis, count);
	return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}

export function nearestAxis(x: number, y: number, count: number): number {
	const turn = (Math.atan2(y, x) + Math.PI / 2) / (Math.PI * 2);
	return ((Math.round(turn * count) % count) + count) % count;
}

export function valueAt(x: number, y: number, axis: number, count: number): Scale {
	const direction = pointAt(axis, count, 1);
	const reach = x * direction.x + y * direction.y;
	const value = Math.round(1 + ((reach - innerRadius) / (1 - innerRadius)) * 4);
	return Math.min(5, Math.max(1, value)) as Scale;
}

/** Contour fermé et lisse passant par le bout de chaque branche. `ripple` ondule le bord. */
export function outline(radii: readonly number[], ripple: (angle: number) => number, size: number): string {
	const count = radii.length;
	const steps = count * 14;
	let path = '';
	for (let step = 0; step < steps; step++) {
		const position = (step / steps) * count;
		const axis = Math.floor(position);
		const t = position - axis;
		const at = (offset: number) => radii[(axis + offset + count) % count];
		// Catmull-Rom sur les rayons : la goutte reste ronde entre deux branches.
		const [a, b, c, d] = [at(-1), at(0), at(1), at(2)];
		const radius = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
		const angle = angleOf(position, count);
		const reach = Math.max(0.12, radius + ripple(angle)) * size;
		path += `${step ? 'L' : 'M'}${(Math.cos(angle) * reach).toFixed(1)} ${(Math.sin(angle) * reach).toFixed(1)}`;
	}
	return path + 'Z';
}
