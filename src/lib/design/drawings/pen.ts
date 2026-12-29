import { step } from '../aroma-shapes.ts';

export { circle, ellipse, step } from '../aroma-shapes.ts';

/**
 * La main de Di.Vinalisa : un trait, un trait fin, un seul aplat.
 * - line, fine : le trait et le détail, à la couleur du texte.
 * - solid : l'aplat, la matière du vin. Bordeaux sur les pages claires.
 * - shape : un objet opaque, qui cache ce qui est derrière lui, et son contour.
 * - cut, gleam : ce qui s'efface, en surface ou au trait. Le reflet est toujours oblique, comme les traits du logo.
 * - ink : le trait en plein, pour ce qui brille.
 * Les couches se peignent dans l'ordre.
 */
export type LayerKind = 'line' | 'fine' | 'ink' | 'solid' | 'shape' | 'cut' | 'gleam';
export type Layer = readonly [LayerKind, string];
export interface Sketch {
	/** Gauche, haut, largeur, hauteur. */
	box: readonly [number, number, number, number];
	layers: readonly Layer[];
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Une feuille de vigne à cinq lobes, posée par sa queue. `turn` : où pointe sa pointe, 0 vers le haut. */
export function vineLeaf(x: number, y: number, turn: number, length: number): string {
	const half = [[0, 1], [15, 0.8], [27, 0.6], [46, 0.88], [60, 0.95], [72, 0.72], [88, 0.52], [108, 0.72], [124, 0.7], [146, 0.4], [180, 0.1]];
	const rim = [...half, ...half.slice(1, -1).reverse().map(([angle, reach]) => [-angle, reach])];
	const middle = step(x, y, turn, length * 0.42);
	const points = rim.map(([angle, reach]) => step(middle.x, middle.y, turn + angle, length * 0.58 * reach));
	return `M${points.map((point) => `${round(point.x)} ${round(point.y)}`).join('L')}Z`;
}
/** Ses nervures, taillées dans l'aplat. */
export function veins(x: number, y: number, turn: number, length: number): string {
	const heart = step(x, y, turn, length * 0.3);
	return [0, 54, -54].map((angle) => {
		const end = step(heart.x, heart.y, turn + angle, length * (angle ? 0.34 : 0.46));
		return `M${round(heart.x)} ${round(heart.y)}L${round(end.x)} ${round(end.y)}`;
	}).join('');
}
export const leafLayers = (x: number, y: number, turn: number, length: number): Layer[] => [
	['solid', vineLeaf(x, y, turn, length)],
	['gleam', veins(x, y, turn, length)]
];

const ball = (x: number, y: number, r: number) => `M${round(x - r)} ${round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
/** Une grappe, ses grains du fond vers l'avant. `rows` : combien par rang, de haut en bas. */
export function bunch(x: number, y: number, r: number, rows: readonly number[], kind: 'shape' | 'solid' = 'shape'): Layer[] {
	return rows.flatMap((count, row) =>
		Array.from({ length: count }, (_, at): Layer => [kind, ball(x + (at - (count - 1) / 2) * r * 1.84 + (row % 2 ? r * 0.16 : 0), y + row * r * 1.56, r)])
	);
}
/** Un rang de lignes parallèles entre deux bords : vignes, douelles, tissage. */
export const rows = (count: number, draw: (at: number) => string) => Array.from({ length: count }, (_, index) => draw(count > 1 ? index / (count - 1) : 0.5)).join('');

/** Combien de nombres prend chaque commande d'un tracé. */
const arity: Record<string, number> = { m: 2, l: 2, t: 2, h: 1, v: 1, c: 6, s: 4, q: 4, a: 7, z: 0 };
/** Un dessin déjà fait, posé ailleurs et à une autre taille : le rat reste le même rat partout. */
export function placed(layers: readonly Layer[], x: number, y: number, scale: number): Layer[] {
	return layers.map(([kind, d]) => [
		kind,
		d.replace(/([a-z])([^a-z]*)/gi, (_, command: string, rest: string, offset: number) => {
			const type = command.toLowerCase();
			// Un « m » en tête de tracé est absolu.
			const isAbsolute = command !== type || (type === 'm' && offset === 0);
			const numbers = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
			const moved = numbers.map((value, index) => {
				const at = index % arity[type];
				if (type === 'a' && at > 1 && at < 5) return value;
				if (!isAbsolute || (type === 'a' && at < 2)) return round(value * scale);
				const isVertical = type === 'v' || (type !== 'h' && (type === 'a' ? at === 6 : at % 2 === 1));
				return round(value * scale + (isVertical ? y : x));
			});
			return command + moved.join(' ');
		})
	]);
}
