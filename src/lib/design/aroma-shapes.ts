/** De quoi dessiner les arômes : les tons de la charte et quelques formes. Tout tient dans un carré de 48. */
/** Les couleurs de la charte, et les nuances que ses infographies en tirent (or des blancs, rose des rosés). */
export const tones = {
	red: '#B4504F',
	rose: '#C97F78',
	mauve: '#96606B',
	tan: '#B08A78',
	gold: '#B5A55A',
	amber: '#CB8A4E',
	olive: '#96935F',
	linen: '#D3C3B2',
	grey: '#A3A3A3'
} as const;

export const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
export const ellipse = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
/** Des pétales réguliers autour d'un centre. `width` : la demi-largeur d'un pétale. */
export function petals(x: number, y: number, count: number, length: number, width: number, tip = 0.75): string {
	return Array.from({ length: count }, (_, index) => {
		const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
		const at = (along: number, side: number) =>
			`${(x + Math.cos(angle) * along - Math.sin(angle) * side).toFixed(1)} ${(y + Math.sin(angle) * along + Math.cos(angle) * side).toFixed(1)}`;
		return `M${at(2, 0)}C${at(length * 0.35, width)} ${at(length * tip, width)} ${at(length, 0)}C${at(length * tip, -width)} ${at(length * 0.35, -width)} ${at(2, 0)}z`;
	}).join('');
}


const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** Avance de `along` dans la direction `degrees` (0 vers le haut, sens horaire), puis de `side` vers la droite. */
export function step(x: number, y: number, degrees: number, along: number, side = 0) {
	const angle = (degrees * Math.PI) / 180;
	return { x: x + Math.sin(angle) * along + Math.cos(angle) * side, y: y - Math.cos(angle) * along + Math.sin(angle) * side };
}
/** Une feuille pointue qui part de (x, y). `width` : sa demi-largeur ; `belly` : où elle est la plus large. */
export function leaf(x: number, y: number, degrees: number, length: number, width: number, belly = 0.45): string {
	const at = (along: number, side: number) => {
		const spot = step(x, y, degrees, along, side);
		return point(spot.x, spot.y);
	};
	const [low, high] = [length * belly * 0.5, length * (belly + 0.3)];
	return `M${at(0, 0)}C${at(low, width * 1.3)} ${at(high, width)} ${at(length, 0)}C${at(high, -width)} ${at(low, -width * 1.3)} ${at(0, 0)}z`;
}
/** Un trait droit dans une direction : nervure, tige, étamine. */
export function ray(x: number, y: number, degrees: number, length: number, from = 0): string {
	const [start, end] = [step(x, y, degrees, from), step(x, y, degrees, length)];
	return `M${point(start.x, start.y)}L${point(end.x, end.y)}`;
}
/** Répète un tracé pour chaque élément. */
export const each = <T>(items: readonly T[], draw: (item: T, index: number) => string) => items.map(draw).join('');
