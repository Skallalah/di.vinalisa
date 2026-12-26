/**
 * Recadre chaque photo de static/bottles au ras de la bouteille, pour que toutes
 * aient la même taille à l'écran. À relancer après avoir ajouté une photo détourée.
 * Usage : node scripts/trim-bottles.mjs
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const folder = 'static/bottles';
const browser = await chromium.launch();
const page = await browser.newPage();

for (const name of (await readdir(folder)).filter((file) => /\.(webp|png)$/.test(file))) {
	const mime = name.endsWith('.png') ? 'image/png' : 'image/webp';
	const source = `data:${mime};base64,${(await readFile(`${folder}/${name}`)).toString('base64')}`;
	const result = await page.evaluate(
		async ({ source, mime }) => {
			const image = new Image();
			image.src = source;
			await image.decode();
			const canvas = document.createElement('canvas');
			const context = canvas.getContext('2d');
			const { naturalWidth: width, naturalHeight: height } = image;
			[canvas.width, canvas.height] = [width, height];
			context.drawImage(image, 0, 0);
			const { data } = context.getImageData(0, 0, width, height);
			let [left, top, right, bottom] = [width, height, -1, -1];
			for (let y = 0; y < height; y++)
				for (let x = 0; x < width; x++)
					if (data[(y * width + x) * 4 + 3] > 40) {
						left = Math.min(left, x);
						right = Math.max(right, x);
						top = Math.min(top, y);
						bottom = y;
					}
			const size = { width: right - left + 1, height: bottom - top + 1 };
			if (size.width === width && size.height === height) return { ...size, unchanged: true };
			Object.assign(canvas, size);
			context.drawImage(image, -left, -top);
			return { ...size, url: canvas.toDataURL(mime, 0.95) };
		},
		{ source, mime }
	);
	if (result.url) await writeFile(`${folder}/${name}`, Buffer.from(result.url.split(',')[1], 'base64'));
	console.log(name, `${result.width}x${result.height}`, result.unchanged ? '(inchangée)' : '');
}
await browser.close();
