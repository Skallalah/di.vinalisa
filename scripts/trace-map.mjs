/**
 * Vectorise la carte des vignobles de Di.Vinalisa (docs/sources/carte-vignobles.png)
 * en tracés SVG : npm run trace-map. À relancer seulement si la carte change.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const source = readFileSync('docs/sources/carte-vignobles.png').toString('base64');
/** Un point au cœur de chaque région : chaque tache grise rejoint la plus proche de même teinte. */
const seeds = JSON.parse(readFileSync('scripts/map-seeds.json', 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage();
const { width, height, grey } = await page.evaluate(async (data) => {
	const image = new Image();
	image.src = `data:image/png;base64,${data}`;
	await image.decode();
	const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
	const surface = canvas.getContext('2d');
	surface.fillStyle = '#fff';
	surface.fillRect(0, 0, canvas.width, canvas.height);
	surface.drawImage(image, 0, 0);
	const { data: pixels } = surface.getImageData(0, 0, canvas.width, canvas.height);
	return { width: canvas.width, height: canvas.height, grey: Array.from({ length: pixels.length / 4 }, (_, i) => pixels[i * 4]) };
}, source);
await browser.close();

const size = width * height;
const around = (i, radius) => {
	const [x, y] = [i % width, Math.floor(i / width)];
	const found = [];
	for (let dy = -radius; dy <= radius; dy++)
		for (let dx = -radius; dx <= radius; dx++)
			if (dx * dx + dy * dy <= radius * radius + 0.5 && x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height)
				found.push(i + dy * width + dx);
	return found;
};
const dilate = (mask, radius) => mask.map((_, i) => around(i, radius).some((j) => mask[j]));
const erode = (mask, radius) => mask.map((_, i) => around(i, radius).every((j) => mask[j]));

function components(mask) {
	const seen = new Uint8Array(size);
	const result = [];
	for (let start = 0; start < size; start++) {
		if (!mask[start] || seen[start]) continue;
		const cells = [start];
		seen[start] = 1;
		for (let at = 0; at < cells.length; at++)
			for (const next of around(cells[at], 1)) if (mask[next] && !seen[next]) (seen[next] = 1), cells.push(next);
		result.push(cells);
	}
	return result.sort((a, b) => b.length - a.length);
}
const maskOf = (cells) => {
	const mask = new Array(size).fill(false);
	for (const i of cells) mask[i] = true;
	return mask;
};

/** Contours lissés d'un masque : flou léger, puis courbes de niveau interpolées. */
function trace(mask, tolerance) {
	let field = mask.map(Number);
	for (let pass = 0; pass < 2; pass++)
		field = field.map((_, i) => around(i, 1).reduce((sum, j) => sum + field[j], 0) / around(i, 1).length);
	const segments = new Map();
	const key = (p) => p.map((v) => v.toFixed(3)).join();
	for (let y = 0; y < height - 1; y++)
		for (let x = 0; x < width - 1; x++) {
			const i = y * width + x;
			const [a, b, c, d] = [field[i], field[i + 1], field[i + width + 1], field[i + width]];
			const code = (a > 0.5) * 8 + (b > 0.5) * 4 + (c > 0.5) * 2 + (d > 0.5);
			if (!code || code === 15) continue;
			const mix = (p, q) => (0.5 - p) / (q - p);
			const top = () => [x + mix(a, b), y];
			const right = () => [x + 1, y + mix(b, c)];
			const bottom = () => [x + mix(d, c), y + 1];
			const left = () => [x, y + mix(a, d)];
			const lines = {
				1: [[bottom, left]], 2: [[right, bottom]], 3: [[right, left]], 4: [[top, right]], 5: [[top, left], [bottom, right]],
				6: [[top, bottom]], 7: [[top, left]], 8: [[left, top]], 9: [[bottom, top]], 10: [[left, bottom], [right, top]],
				11: [[right, top]], 12: [[left, right]], 13: [[bottom, right]], 14: [[left, bottom]]
			}[code];
			for (const [from, to] of lines) segments.set(key(from()), { from: from(), to: to() });
		}
	const loops = [];
	while (segments.size) {
		const [firstKey, first] = segments.entries().next().value;
		segments.delete(firstKey);
		const loop = [first.from];
		for (let at = first.to; segments.has(key(at)); ) {
			loop.push(at);
			const next = segments.get(key(at));
			segments.delete(key(at));
			at = next.to;
		}
		if (loop.length > 6) loops.push(simplify(loop, tolerance));
	}
	return loops.map((loop) => `M${loop.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`).join('');
}
/** Douglas-Peucker : retire les points qui ne changent pas le dessin. */
function simplify(points, tolerance) {
	if (points.length < 3) return points;
	const [[ax, ay], [bx, by]] = [points[0], points.at(-1)];
	const length = Math.hypot(bx - ax, by - ay);
	let [farthest, index] = [0, 0];
	points.forEach(([x, y], i) => {
		const distance = length < 0.01 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
		if (distance > farthest) [farthest, index] = [distance, i];
	});
	if (farthest <= tolerance) return [points[0], points.at(-1)];
	return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

// La mer est ce qu'on atteint depuis les coins sans traverser un trait.
const wall = dilate(grey.map((value) => value < 150), 1);
const sea = new Array(size).fill(false);
const queue = [0, width - 1, size - width, size - 1];
for (const i of queue) sea[i] = true;
for (let at = 0; at < queue.length; at++) {
	const i = queue[at];
	const x = i % width;
	for (const next of [x > 0 && i - 1, x < width - 1 && i + 1, i >= width && i - width, i < size - width && i + width])
		if (next !== false && !sea[next] && !wall[next]) (sea[next] = true), queue.push(next);
}
// Une tache est un aplat : ses voisins ont la même teinte. Le texte, lui, varie à chaque pixel.
const flat = grey.map((value, i) => value > 50 && value < 232 && around(i, 1).every((j) => Math.abs(grey[j] - value) < 9));
const regions = Object.fromEntries(seeds.map(({ name }) => [name, new Array(size).fill(false)]));
for (const cells of components(flat).filter((cells) => cells.length > 3)) {
	const [cx, cy] = [0, 1].map((axis) => cells.reduce((sum, i) => sum + (axis ? Math.floor(i / width) : i % width), 0) / cells.length);
	const inside = (polygon) =>
		polygon.reduce((is, [x, y], i) => {
			const [px, py] = polygon.at(i - 1);
			return y > cy !== py > cy && cx < ((px - x) * (cy - y)) / (py - y) + x ? !is : is;
		}, false);
	const distance = ({ polygons }) => Math.min(...polygons.map((polygon) => (inside(polygon) ? 0 : Math.min(...polygon.map(([x, y]) => Math.hypot(x - cx, y - cy))))));
	const { name } = seeds.toSorted((a, b) => distance(a) - distance(b))[0];
	// Le bord d'une tache, écarté car sa teinte est mélangée, lui revient.
	for (const i of cells) for (const j of around(i, 1)) regions[name][j] = true;
}

// Une ouverture efface les noms écrits sur la mer et collés à la côte.
const land = dilate(erode(sea.map((isSea) => !isSea), 7), 6);
const planted = dilate(sea.map((_, i) => seeds.some(({ name }) => regions[name][i])), 2);
land.forEach((_, i) => (land[i] ||= planted[i]));
const [mainland, corsica] = components(land);
console.log('terres', mainland.length, corsica?.length);

const shapes = seeds.map(({ name }) => {
	const mask = erode(dilate(regions[name], 2), 2);
	const cells = mask.flatMap((is, i) => (is ? [i] : []));
	const bounds = cells.reduce(
		([left, top, right, bottom], i) => [Math.min(left, i % width), Math.min(top, Math.floor(i / width)), Math.max(right, i % width), Math.max(bottom, Math.floor(i / width))],
		[width, height, 0, 0]
	);
	console.log(name, cells.length, bounds.join());
	return { name, bounds, path: trace(mask, 0.35) };
});

writeFileSync(
	'src/lib/map/france.ts',
	`// Fichier produit par scripts/trace-map.mjs : ne pas modifier à la main.
import type { RegionName } from '../domain/regions.ts';

export interface RegionShape {
	name: RegionName;
	/** Gauche, haut, droite, bas. */
	bounds: readonly [number, number, number, number];
	path: string;
}

export const mapSize = { width: ${width}, height: ${height} };

export const landPath =
	'${trace(maskOf(mainland), 0.45)}${corsica ? trace(maskOf(corsica), 0.35) : ''}';

export const regionShapes: readonly RegionShape[] = ${JSON.stringify(shapes, null, '\t').replace(/"(name|bounds|path)":/g, '$1:').replace(/"([^"]*)"/g, "'$1'").replace(/\[\s+(\d+),\s+(\d+),\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2, $3, $4]')};
`
);
