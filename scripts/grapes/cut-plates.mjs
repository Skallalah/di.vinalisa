/**
 * Détoure les planches de l'Ampélographie (domaine public, voir docs/cepages.md) : le papier s'efface,
 * il reste le sarment, la feuille et la grappe.
 *
 * node scripts/grapes/cut-plates.mjs DOSSIER_DES_PLANCHES static/vines
 */
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const [from, to, only] = process.argv.slice(2);
const run = (args, input) => execFileSync('magick', args, { input, maxBuffer: 1 << 28 });
/** Des planches où la tranche du livre se voit : on rogne leurs bords. */
const trimmed = ['savagnin', 'savagnin-rose', 'sciaccarello', 'sacy', 'trousseau'];
const median = (list) => list.toSorted((a, b) => a - b)[list.length >> 1];

for (const file of readdirSync(from).filter((name) => name.endsWith('.jpg') && (!only || only.split(',').includes(basename(name, '.jpg'))))) {
	const path = join(from, file);
	const source = [path, ...(trimmed.includes(basename(file, '.jpg')) ? ['-gravity', 'center', '-crop', '89%x100%+0+0', '+repage'] : []), '-resize', '900x1300>'];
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
	const isPaper = (at) => ground.label[at] >= 0 && (ground.found[ground.label[at]].touchesEdge || ground.found[ground.label[at]].count > 140);
	const plant = regions((at) => !isPaper(at));
	const largest = plant.found.reduce((best, region, index) => (region.count > plant.found[best].count ? index : best), 0);

	const image = Buffer.alloc(size * 4);
	for (let at = 0; at < size; at++) {
		pixels.copy(image, at * 4, at * 3, at * 3 + 3);
		image[at * 4 + 3] = plant.label[at] === largest ? 255 : 0;
	}
	// Un demi-pixel rogné puis adouci : le liseré crème du papier disparaît.
	run([
		'-size', `${width}x${height}`, '-depth', '8', 'rgba:-', '-channel', 'A', '-morphology', 'Erode', 'Disk:1.5', '-blur', '0x0.8', '+channel',
		'-trim', '+repage', '-resize', '440x560>', '-define', 'webp:alpha-quality=85', '-quality', '80', join(to, `${basename(file, '.jpg')}.webp`)
	], image);
}
