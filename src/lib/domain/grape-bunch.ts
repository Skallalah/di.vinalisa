/** Où se tient un grain dans la grappe : son centre et son rayon, dans l'unité de la largeur donnée. */
export interface Berry<T> {
	item: T;
	x: number;
	y: number;
	radius: number;
}
export interface Bunch<T> {
	berries: readonly Berry<T>[];
	height: number;
}

/** Deux grains voisins se touchent et se recouvrent un peu, comme dans une vraie grappe. */
const squeeze = 0.94;

/**
 * Serre des grains de tailles différentes en grappe : les premiers en haut, au milieu, les suivants autour et dessous.
 * Même liste, même grappe : rien n'est tiré au hasard.
 */
export function packBunch<T>(items: readonly { item: T; radius: number }[], width: number): Bunch<T> {
	const berries: Berry<T>[] = [];
	const middle = width / 2;
	const isFree = (x: number, y: number, radius: number) =>
		x >= radius - 0.01 && x <= width - radius + 0.01 && y >= radius - 0.01 &&
		berries.every((other) => Math.hypot(other.x - x, other.y - y) >= (other.radius + radius) * squeeze - 0.01);
	for (const { item, radius } of items) {
		const spots: [number, number][] = [];
		if (!berries.length) spots.push([middle - (items.length > 1 ? radius * squeeze : 0), radius]);
		for (const [index, a] of berries.entries()) {
			const reachA = (a.radius + radius) * squeeze;
			// Contre un grain et le haut de la grappe, ou contre un grain et un bord.
			const drop = radius - a.y;
			if (Math.abs(drop) <= reachA) for (const side of [1, -1]) spots.push([a.x + side * Math.sqrt(reachA ** 2 - drop ** 2), radius]);
			for (const wall of [radius, width - radius]) {
				const across = wall - a.x;
				if (Math.abs(across) <= reachA) spots.push([wall, a.y + Math.sqrt(reachA ** 2 - across ** 2)]);
			}
			// Niché entre deux grains.
			for (const b of berries.slice(index + 1)) {
				const reachB = (b.radius + radius) * squeeze;
				const [dx, dy] = [b.x - a.x, b.y - a.y];
				const gap = Math.hypot(dx, dy);
				if (gap > reachA + reachB || !gap) continue;
				const along = (reachA ** 2 - reachB ** 2 + gap ** 2) / (2 * gap);
				const off = Math.sqrt(Math.max(0, reachA ** 2 - along ** 2));
				for (const side of [1, -1]) spots.push([a.x + (dx * along - side * dy * off) / gap, a.y + (dy * along + side * dx * off) / gap]);
			}
		}
		let best: { x: number; y: number; cost: number } | undefined;
		for (const [x, y] of spots) {
			if (!isFree(x, y, radius)) continue;
			// S'éloigner du milieu coûte de plus en plus : la grappe s'effile vers le bas.
			const cost = y + ((x - middle) ** 2 / width) * 1.5;
			if (!best || cost < best.cost - 1e-6) best = { x, y, cost };
		}
		const { x, y } = best ?? { x: middle, y: Math.max(0, ...berries.map((other) => other.y + other.radius)) + radius };
		berries.push({ item, x, y, radius });
	}
	// Recentrée : ses deux bords laissent la même place.
	const left = Math.min(...berries.map(({ x, radius }) => x - radius));
	const right = Math.max(...berries.map(({ x, radius }) => x + radius));
	const shift = berries.length ? (width - left - right) / 2 : 0;
	return {
		berries: berries.map((berry) => ({ ...berry, x: berry.x + shift })),
		height: Math.max(0, ...berries.map(({ y, radius }) => y + radius))
	};
}

/** Le rayon d'un grain selon son importance, de 0 à 1. C'est sa surface qui la dit, pas sa largeur. */
export const berryRadius = (part: number, smallest: number, largest: number) =>
	Math.sqrt(smallest ** 2 + (largest ** 2 - smallest ** 2) * Math.min(1, Math.max(0, part)));
