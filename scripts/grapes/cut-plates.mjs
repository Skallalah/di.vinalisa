/**
 * Détoure les planches de l'Ampélographie (domaine public, voir docs/cepages.md) : le papier s'efface,
 * il reste le sarment, la feuille et la grappe, dans une lumière égale d'un scan à l'autre.
 *
 * node scripts/grapes/cut-plates.mjs DOSSIER_DES_PLANCHES static/vines
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const [from, to, only] = process.argv.slice(2);
const run = (args, input) => execFileSync('magick', args, { input, maxBuffer: 1 << 28 });
/** Des planches où la tranche du livre se voit : on rogne leurs bords. */
const trimmed = ['savagnin', 'savagnin-rose', 'sciaccarello', 'sacy', 'trousseau', 'grenache'];
/** Des grains à grands reflets clairs : on n'y cherche pas de papier entre les feuilles. */
const glossy = ['grenache', 'chasselas'];
const median = (list) => list.toSorted((a, b) => a - b)[list.length >> 1];

for (const file of readdirSync(from).filter((name) => name.endsWith('.jpg') && (!only || only.split(',').includes(basename(name, '.jpg'))))) {
	const path = join(from, file);
	const source = [path, ...(trimmed.includes(basename(file, '.jpg')) ? ['-gravity', 'center', '-crop', '89%x100%+0+0', '+repage'] : []), '-resize', '900x1300'];
	const [width, height] = run([...source, '-format', '%w %h', 'info:']).toString().split(' ').map(Number);
	const pixels = run([...source, '-depth', '8', 'rgb:-']);
	const size = width * height;

	// Le papier s'assombrit vers la reliure : sa couleur se lit ligne par ligne sur les deux marges.
	const clear = [];
	for (let at = 0; at < size; at += 7) {
		const [r, g, b] = pixels.subarray(at * 3, at * 3 + 3);
		if (r > 195 && g > 185 && b > 140 && r - b < 75) clear.push([r, g, b]);
	}
	const paper = [0, 1, 2].map((channel) => median(clear.map((color) => color[channel])));
	const margin = (left) => {
		const rows = Array.from({ length: height }, (_, y) => {
			const list = Array.from({ length: 24 }, (_, x) => ((y * width + left + x) * 3));
			const color = [0, 1, 2].map((channel) => median(list.map((at) => pixels[at + channel])));
			return Math.hypot(...color.map((value, channel) => value - paper[channel])) < 45 ? color : paper;
		});
		return rows;
	};
	const [leftRows, rightRows] = [margin(Math.round(width * 0.03)), margin(Math.round(width * 0.94))];
	const distance = new Float32Array(size);
	for (let y = 0, at = 0; y < height; y++)
		for (let x = 0; x < width; x++, at++) {
			const part = x / width;
			let sum = 0;
			for (let channel = 0; channel < 3; channel++) {
				const ground = leftRows[y][channel] * (1 - part) + rightRows[y][channel] * part;
				sum += (pixels[at * 3 + channel] - ground) ** 2;
			}
			distance[at] = Math.sqrt(sum);
		}

	/** Les zones d'un seul tenant où `test` est vrai. */
	const regions = (test) => {
		const label = new Int32Array(size).fill(-1);
		const found = [];
		const stack = [];
		for (let start = 0; start < size; start++) {
			if (label[start] >= 0 || !test(start)) continue;
			const region = { count: 0, touchesEdge: false };
			label[start] = found.length;
			stack.push(start);
			while (stack.length) {
				const at = stack.pop();
				const x = at % width;
				region.count++;
				if (x < 2 || x > width - 3 || at < width * 2 || at > size - width * 2) region.touchesEdge = true;
				for (const next of [x && at - 1, x < width - 1 && at + 1, at - width, at + width])
					if (next !== false && next >= 0 && next < size && label[next] < 0 && test(next)) {
						label[next] = found.length;
						stack.push(next);
					}
			}
			found.push(region);
		}
		return { label, found };
	};

	// Le blanc pur d'un scan retouché est aussi du papier.
	const ground = regions((at) => distance[at] < 40 || Math.min(pixels[at * 3], pixels[at * 3 + 1], pixels[at * 3 + 2]) > 238);
	// Un trou entre la tige et la feuille est du papier ; un reflet sur un grain est bien plus petit.
	// Certains trous sont plus clairs que le papier alentour. Clairs et un peu chauds, ils en sont aussi ; la pruine d'un grain, elle, est froide.
	const pale = regions((at) => {
		const [r, g, b] = pixels.subarray(at * 3, at * 3 + 3);
		return b > 158 && r - b > 8 && r - b < (b > 185 ? 68 : 52) && r - g < 24;
	});
	// La tranche du livre, plus jaune, dépasse sur les côtés.
	const fringe = regions((at) => {
		const [r, g, b] = pixels.subarray(at * 3, at * 3 + 3);
		return Math.min(r, g, b) > 120 && Math.max(r, g, b) - Math.min(r, g, b) < 82;
	});
	const isGlossy = glossy.includes(basename(file, '.jpg'));
	const isFringe = (at) => fringe.label[at] >= 0 && fringe.found[fringe.label[at]].touchesEdge && Math.min(at % width, width - 1 - (at % width)) < width * 0.09;
	const isPaper = (at) =>
		isFringe(at) ||
		(ground.label[at] >= 0 && (ground.found[ground.label[at]].touchesEdge || ground.found[ground.label[at]].count > (isGlossy ? 600 : 90))) || (!isGlossy && pale.label[at] >= 0 && pale.found[pale.label[at]].count > (Math.min(pixels[at * 3], pixels[at * 3 + 1], pixels[at * 3 + 2]) > 222 ? 24 : 110));
	const plant = regions((at) => !isPaper(at));
	const largest = plant.found.reduce((best, region, index) => (region.count > plant.found[best].count ? index : best), 0);

	// La distance au papier, en pixels, jusqu'à `rim` : le bord du scan mêle la plante et le papier.
	const rim = 4;
	const depth = new Uint8Array(size).fill(255);
	let front = [];
	for (let at = 0; at < size; at++) if (plant.label[at] !== largest) depth[at] = 0;
	for (let at = 0; at < size; at++) if (!depth[at]) front.push(at);
	const color = Buffer.from(pixels);
	const around = (at) => [at % width && at - 1, at % width < width - 1 && at + 1, at - width, at + width].filter((next) => next !== false && next >= 0 && next < size);
	for (let step = 1; step <= rim; step++) {
		const next = [];
		for (const at of front) for (const near of around(at)) if (depth[near] === 255) (depth[near] = step), next.push(near);
		front = next;
	}
	// Chaque pixel du bord reprend la couleur de la plante, juste derrière lui : plus de liseré clair.
	for (let step = rim; step >= 0; step--)
		for (let at = 0; at < size; at++) {
			if (depth[at] !== step) continue;
			const inner = around(at).filter((near) => depth[near] > step);
			if (!inner.length) continue;
			for (let channel = 0; channel < 3; channel++) color[at * 3 + channel] = inner.reduce((sum, near) => sum + color[near * 3 + channel], 0) / inner.length;
		}

	// Le plus sombre et le plus clair de la plante s'étirent jusqu'aux extrêmes : un scan voilé retrouve sa lumière.
	const light = (at) => 0.3 * color[at * 3] + 0.59 * color[at * 3 + 1] + 0.11 * color[at * 3 + 2];
	const lights = [];
	for (let at = 0; at < size; at += 5) if (depth[at] > rim) lights.push(light(at));
	lights.sort((a, b) => a - b);
	const [dark, bright] = [0.01, 0.985].map((part) => lights[Math.floor(lights.length * part)]);
	const gain = Math.min(1.32, 226 / (bright - dark));
	const mean = [0, 1, 2].map((channel) => { let sum = 0, count = 0; for (let at = 0; at < size; at += 5) if (depth[at] > rim) (sum += color[at * 3 + channel]), count++; return sum / count; });
	const image = Buffer.alloc(size * 4);
	for (let at = 0; at < size; at++) {
		for (let channel = 0; channel < 3; channel++) {
			const value = depth[at] ? color[at * 3 + channel] : mean[channel];
			image[at * 4 + channel] = Math.max(0, Math.min(255, (value - dark) * gain + 14));
		}
		image[at * 4 + 3] = depth[at] >= 1 ? 255 : 0;
	}
	const alpha = run(['-size', `${width}x${height}`, '-depth', '8', 'rgba:-', '-alpha', 'extract', '-morphology', 'Erode', 'Disk:1', '-blur', '0x0.7', 'miff:-'], image);
	const mask = join(tmpdir(), `${basename(file, '.jpg')}-mask.miff`);
	writeFileSync(mask, alpha);
	// Le contraste local rend leur relief aux grappes noires ; un léger piqué, leur grain.
	run([
		'-size', `${width}x${height}`, '-depth', '8', 'rgba:-', '-alpha', 'off',
		'(', '+clone', '-colorspace', 'Lab', '-channel', 'R', '-clahe', '30x30%+128+1.5', '+channel', '-colorspace', 'sRGB', ')',
		'-define', 'compose:args=38', '-compose', 'blend', '-composite', mask, '-alpha', 'off', '-compose', 'CopyOpacity', '-composite',
		'-trim', '+repage', '-resize', '520x680>', '-modulate', '101,86', '-channel', 'RGB', '-unsharp', '0x0.8+0.7+0.01', '+channel',
		'-define', 'webp:alpha-quality=90', '-quality', '80', join(to, `${basename(file, '.jpg')}.webp`)
	], image);
	rmSync(mask);
}
