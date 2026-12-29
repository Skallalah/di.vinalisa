/** La matière de la cave : des grains qui se poussent, et la surface d'un liquide qui ondule. Rien ici ne dessine. */

export interface Grain {
	x: number;
	y: number;
	/** Sa place à l'instant d'avant : la vitesse, c'est l'écart entre les deux. */
	px: number;
	py: number;
	r: number;
	turn: number;
	/** 0 : une baie ronde. 1 : une peau vide. */
	flat: number;
	/** Secondes depuis son arrivée. */
	age: number;
}
export const grain = (x: number, y: number, r: number, flat = 0, turn = 0): Grain => ({ x, y, px: x, py: y, r, turn, flat, age: 0 });

export interface World {
	/** L'accélération d'un grain : il tombe, ou il remonte s'il flotte. */
	pull: (grain: Grain) => number;
	/** Le remet dans son récipient. */
	confine: (grain: Grain) => void;
	/** Ce qu'il garde de sa vitesse d'un pas à l'autre : 1 dans l'air, moins dans le jus. */
	glide: number;
}
/** Un soixantième de seconde. Les grains se repoussent sans jamais se traverser. */
export function stepGrains(grains: Grain[], { pull, confine, glide }: World, dt = 1 / 60) {
	for (const item of grains) {
		const [vx, vy] = [(item.x - item.px) * glide, (item.y - item.py) * glide];
		item.px = item.x;
		item.py = item.y;
		item.x += vx;
		item.y += vy + pull(item) * dt * dt;
		item.turn += vx * 0.06;
		item.age += dt;
	}
	for (let pass = 0; pass < 3; pass++) {
		for (let i = 0; i < grains.length; i++) {
			const a = grains[i];
			for (let j = i + 1; j < grains.length; j++) {
				const b = grains[j];
				const [dx, dy] = [b.x - a.x, b.y - a.y];
				// Une peau vide prend moins de place qu'une baie.
				const room = a.r * (1 - a.flat * 0.34) + b.r * (1 - b.flat * 0.34);
				const apart = dx * dx + dy * dy;
				if (apart >= room * room || apart === 0) continue;
				const distance = Math.sqrt(apart);
				const push = ((room - distance) / distance) * 0.5;
				a.x -= dx * push;
				a.y -= dy * push;
				b.x += dx * push;
				b.y += dy * push;
			}
		}
		grains.forEach(confine);
	}
}

/** Une surface de liquide : des colonnes reliées par des ressorts. */
export class Surface {
	readonly heights: number[];
	private readonly speeds: number[];

	constructor(count = 28) {
		this.heights = Array(count).fill(0);
		this.speeds = Array(count).fill(0);
	}
	/** `at` : de 0 à 1, d'un bord à l'autre. */
	splash(at: number, power: number) {
		const middle = at * (this.heights.length - 1);
		this.speeds.forEach((_, index) => (this.speeds[index] += power * Math.exp(-((index - middle) ** 2) / 3)));
	}
	step() {
		const { heights, speeds } = this;
		const last = heights.length - 1;
		for (let index = 0; index <= last; index++) {
			const around = heights[Math.max(0, index - 1)] + heights[Math.min(last, index + 1)] - 2 * heights[index];
			speeds[index] = (speeds[index] + around * 0.2 - heights[index] * 0.012) * 0.975;
		}
		for (let index = 0; index <= last; index++) heights[index] += speeds[index];
	}
}

/** Des places fixes et bien réparties : le même dessin à chaque visite. */
export const scatter = (index: number, seed = 0) => ({ x: (index * 0.7549 + seed) % 1, y: (index * 0.5698 + seed * 1.7) % 1 });
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
/** De 0 à 1, sans à-coup au départ ni à l'arrivée. */
export const ease = (value: number) => {
	const t = clamp(value, 0, 1);
	return t * t * (3 - 2 * t);
};
/** Mélange deux couleurs `#rrggbb`. */
export function mix(from: string, to: string, part: number): string {
	const channel = (color: string, at: number) => parseInt(color.slice(at, at + 2), 16);
	return `#${[1, 3, 5].map((at) => Math.round(channel(from, at) + (channel(to, at) - channel(from, at)) * clamp(part, 0, 1)).toString(16).padStart(2, '0')).join('')}`;
}
