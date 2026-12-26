/**
 * Prépare des photos de bouteilles prises sur fond blanc ou déjà détourées :
 * retire le fond, recadre au plus près, réduit à 1400 px de haut, enregistre en WebP.
 * node scripts/cut-out-bottle.mjs <dossier de sortie> <photo> [<photo> ...]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { chromium } from '@playwright/test';

const [output, ...photos] = process.argv.slice(2);
const browser = await chromium.launch();
await Promise.all(
	photos.map(async (photo) => {
		const page = await browser.newPage();
		const type = { '.png': 'png', '.webp': 'webp' }[extname(photo)] ?? 'jpeg';
		const { data, width, height } = await page.evaluate(cutOut, `data:image/${type};base64,${readFileSync(photo).toString('base64')}`);
		const name = basename(photo, extname(photo));
		writeFileSync(join(output, `${name}.webp`), Buffer.from(data, 'base64'));
		console.log(name, `${width}x${height}`, `${Math.round((data.length * 0.75) / 1024)} Ko`);
	})
);
await browser.close();

/** S'exécute dans la page. */
async function cutOut(source) {
	const image = new Image();
	image.src = source;
	await image.decode();
	const [width, height] = [image.naturalWidth, image.naturalHeight];
	const canvas = Object.assign(document.createElement('canvas'), { width, height });
	const surface = canvas.getContext('2d', { willReadFrequently: true });
	surface.drawImage(image, 0, 0);
	const picture = surface.getImageData(0, 0, width, height);
	const { data } = picture;
	const isCutOut = [0, width - 1, (height - 1) * width, height * width - 1].some((i) => data[i * 4 + 3] < 10);

	if (!isCutOut) {
		// Le fond : le blanc et l'ombre grise claire qu'on atteint depuis les bords.
		const isBackdrop = (i) => {
			const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
			return Math.min(r, g, b) > 226 && Math.max(r, g, b) - Math.min(r, g, b) < 14;
		};
		const outside = new Uint8Array(width * height);
		const queue = [];
		const visit = (i) => {
			if (!outside[i] && isBackdrop(i)) (outside[i] = 1), queue.push(i);
		};
		for (let x = 0; x < width; x++) visit(x), visit((height - 1) * width + x);
		for (let y = 0; y < height; y++) visit(y * width), visit(y * width + width - 1);
		while (queue.length) {
			const i = queue.pop();
			const x = i % width;
			if (x) visit(i - 1);
			if (x < width - 1) visit(i + 1);
			if (i >= width) visit(i - width);
			if (i < width * (height - 1)) visit(i + width);
		}
		repairLabel(outside);
		// Sur le contour, le blanc s'est mélangé au verre : on l'en retire.
		const original = data.slice();
		const light = (i) => Math.min(original[i * 4], original[i * 4 + 1], original[i * 4 + 2]);
		for (let i = 0; i < outside.length; i++) {
			if (outside[i]) {
				data[i * 4 + 3] = 0;
				continue;
			}
			const [x, y] = [i % width, Math.floor(i / width)];
			let isEdge = false;
			let core = light(i);
			for (let dy = -3; dy <= 3; dy++)
				for (let dx = -3; dx <= 3; dx++) {
					const [nx, ny] = [x + dx, y + dy];
					if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
					const near = ny * width + nx;
					if (outside[near] && dx * dx + dy * dy <= 5) isEdge = true;
					core = Math.min(core, light(near));
				}
			if (!isEdge) continue;
			const alpha = Math.min(1, Math.max(0, (252 - light(i)) / Math.max(1, 252 - core)));
			data[i * 4 + 3] = alpha * 255;
			for (let c = 0; c < 3; c++) if (alpha > 0.02) data[i * 4 + c] = (original[i * 4 + c] - (1 - alpha) * 252) / alpha;
		}
		surface.putImageData(picture, 0, 0);
	}

	/** Une étiquette blanche se confond avec le fond : une bouteille étant symétrique, l'autre bord dit où elle s'arrête. */
	function repairLabel(outside) {
		const edges = Array.from({ length: height }, (_, y) => {
			const row = outside.subarray(y * width, (y + 1) * width);
			return [row.indexOf(0), row.lastIndexOf(0)];
		});
		const centers = edges.filter(([from]) => from >= 0).map(([from, to]) => (from + to) / 2).sort((a, b) => a - b);
		const axis = centers[Math.floor(centers.length / 2)];
		edges.forEach(([from, to], y) => {
			if (from < 0) return;
			const reach = Math.max(axis - from, to - axis);
			// Seulement en face d'un bord clair : ailleurs, l'écart vient d'une bouteille un peu penchée.
			const edge = to - axis > axis - from ? to - 8 : from + 8;
			const isUneven = Math.abs(axis - from - (to - axis)) > 5 && data[(y * width + edge) * 4 + 2] > 190;
			const [start, end] = isUneven ? [Math.round(axis - reach), Math.round(axis + reach)] : [from, to];
			for (let x = Math.max(0, start); x <= Math.min(width - 1, end); x++) outside[y * width + x] = 0;
		});
	}

	let [left, top, right, bottom] = [width, height, 0, 0];
	for (let i = 0; i < width * height; i++) {
		if (data[i * 4 + 3] < 40) continue;
		const [x, y] = [i % width, Math.floor(i / width)];
		[left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
	}
	const ratio = Math.min(1, 1400 / (bottom - top));
	const result = Object.assign(document.createElement('canvas'), {
		width: Math.round((right - left) * ratio),
		height: Math.round((bottom - top) * ratio)
	});
	const target = result.getContext('2d');
	target.imageSmoothingQuality = 'high';
	target.drawImage(canvas, left, top, right - left, bottom - top, 0, 0, result.width, result.height);
	return { data: result.toDataURL('image/webp', 0.88).split(',')[1], width: result.width, height: result.height };
}
