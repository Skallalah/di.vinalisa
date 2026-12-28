/**
 * Les grains de raisin des grappes, rendus une fois pour toutes : peau translucide, pruine, reflet de fenêtre, ombre portée.
 * `node scripts/grapes/render-berries.mjs` les écrit dans static/berries. Il faut `cwebp`.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const side = 300;
const looks = {
	// core : la chair au fond ; skin : la peau ; glow : la lumière qui traverse ; bloom : la pruine.
	red: { core: [0.1, 0.012, 0.045], skin: [0.3, 0.035, 0.12], glow: [0.62, 0.07, 0.13], bloom: [0.6, 0.55, 0.7], dust: 0.5, edge: 0.55 },
	white: { core: [0.64, 0.62, 0.26], skin: [0.88, 0.86, 0.5], glow: [1, 0.93, 0.6], bloom: [0.96, 0.96, 0.88], dust: 0.42, edge: 0.3 },
	pale: { core: [0.8, 0.765, 0.72], skin: [0.885, 0.86, 0.825], glow: [0.975, 0.96, 0.94], bloom: [0.985, 0.98, 0.965], dust: 0.45, edge: 0.16 }
};

const browser = await chromium.launch();
const page = await browser.newPage();
const folder = mkdtempSync(join(tmpdir(), 'berries-'));
for (const [name, look] of Object.entries(looks))
	for (const seed of [1, 2, 3]) {
		const data = await page.evaluate(({ look, seed, side }) => {
			const canvas = Object.assign(document.createElement('canvas'), { width: side, height: side });
			const context = canvas.getContext('2d');
			const image = context.createImageData(side, side);
			const hash = (x, y, z) => {
				const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 53.3) * 43758.5453;
				return s - Math.floor(s);
			};
			const ease = (t) => t * t * (3 - 2 * t);
			const noise = (x, y, z) => {
				const [i, j, k] = [x, y, z].map(Math.floor);
				const [u, v, w] = [x - i, y - j, z - k].map(ease);
				let sum = 0;
				for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1])
					sum += hash(i + a, j + b, k + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
				return sum;
			};
			const cloud = (x, y, z) => noise(x, y, z) * 0.5 + noise(x * 2.1, y * 2.1, z * 2.1) * 0.28 + noise(x * 4.3, y * 4.3, z * 4.3) * 0.15 + noise(x * 11, y * 11, z * 11) * 0.07;
			const step = (from, to, value) => ease(Math.min(1, Math.max(0, (value - from) / (to - from))));
			const mix = (a, b, t) => a.map((value, at) => value + (b[at] - value) * t);
			const unit = (v) => v.map((value) => value / Math.hypot(...v));
			const light = unit([-0.45, -0.62, 0.64]);
			// Le grain occupe 88 % du carré ; le reste reçoit son ombre.
			const radius = side * 0.44;
			const sub = 3;
			for (let py = 0; py < side; py++)
				for (let px = 0; px < side; px++) {
					const total = [0, 0, 0, 0];
					for (let a = 0; a < sub; a++) for (let b = 0; b < sub; b++) {
						const x = ((px + (a + 0.5) / sub - side / 2) / radius) * 1.035;
						const y = (py + (b + 0.5) / sub - side / 2) / radius;
						// Une ombre douce, vers le bas, sur le grain voisin.
						const shade = 0.42 * (1 - step(0.78, 1.13, Math.hypot(x, y - 0.045)));
						const d = Math.hypot(x, y);
						if (d >= 1) { total[3] += shade; continue; }
						const z = Math.sqrt(1 - d * d);
						const n = [x, y, z];
						const facing = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
						const wrap = (n[0] * light[0] + n[1] * light[1] + n[2] * light[2]) * 0.5 + 0.5;
						// La lumière entre en haut à gauche et ressort, colorée, de l'autre côté.
						const through = Math.max(0, x * 0.5 + y * 0.72) ** 2 * step(0.12, 0.7, d) * (1 - step(0.93, 1, d) * 0.55);
						let color = mix(look.core, look.skin, 0.2 + 0.8 * wrap ** 1.4);
						color = mix(color, look.glow, Math.min(1, through * 0.95 + facing * 0.16));
						const vein = cloud(x * 2.4 + 9, y * 2.4, z * 2.4);
						color = color.map((value) => value * (0.9 + 0.22 * vein));
						// La pruine : une poussière mate, effacée par endroits là où un doigt a frotté.
						const dust = step(0.34, 0.68, cloud(x * 1.7 + 3, y * 1.7 + 5, z * 1.7)) * (0.4 + 0.6 * wrap) * look.dust * (0.55 + 0.9 * noise(x * 34, y * 34, z * 34) * noise(x * 13 + 4, y * 13, z * 13));
						color = mix(color, look.bloom, dust);
						// Le bord tourne : plus sombre, puis un liseré de ciel.
						color = color.map((value) => value * (1 - look.edge * step(0.66, 1, d) * (1 - through)));
						const rim = (1 - z) ** 3.2 * (0.2 + 0.8 * step(0.2, -0.9, y + x * 0.4));
						color = mix(color, [0.93, 0.95, 1], rim * 0.42);
						// Le ciel se reflète, haut et doux, au-dessus du nom.
						const [u, v] = [(x + 0.36) * 0.86 - (y + 0.6) * 0.5, (y + 0.6) * 0.86 + (x + 0.36) * 0.5];
						const glint = 1 - step(0.35, 1.25, Math.hypot(u / 0.27, v / 0.105));
						const pane = glint * (0.75 + 0.25 * noise(x * 30, y * 30, 2)) * (1 - 0.8 * dust);
						const sheen = Math.exp(-(((x + 0.34) / 0.5) ** 2 + ((y + 0.52) / 0.38) ** 2) * 1.5) * 0.2;
						color = mix(color, [1, 1, 1], Math.min(1, pane * 0.7 + sheen));
						const cover = Math.min(1, (1 - d) * radius);
						for (let at = 0; at < 3; at++) total[at] += Math.min(1, color[at]) * cover;
						total[3] += cover + shade * (1 - cover);
					}
					const at = (py * side + px) * 4;
					const alpha = total[3] / sub ** 2;
					for (let channel = 0; channel < 3; channel++) image.data[at + channel] = alpha ? Math.round((total[channel] / total[3]) * 255) : 0;
					image.data[at + 3] = Math.round(alpha * 255);
				}
			context.putImageData(image, 0, 0);
			return canvas.toDataURL('image/png').split(',')[1];
		}, { look, seed, side });
		const source = join(folder, `${name}-${seed}.png`);
		writeFileSync(source, Buffer.from(data, 'base64'));
		execFileSync('cwebp', ['-quiet', '-q', '84', '-alpha_q', '90', source, '-o', `static/berries/${name}-${seed}.webp`]);
	}
await browser.close();
