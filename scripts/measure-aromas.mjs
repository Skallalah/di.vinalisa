// Mesure chaque dessin d'arôme et écrit le cadre qui lui donne la même taille que les autres.
// À relancer après avoir ajouté ou retouché un dessin : node scripts/measure-aromas.mjs
import { writeFileSync } from 'node:fs';
import { webkit } from '@playwright/test';
import { aromaDrawings } from '../src/lib/design/aroma-drawings.ts';

const pen = 1.6;
const browser = await webkit.launch();
const page = await browser.newPage();
const boxes = await page.evaluate((drawings) => {
	const svg = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
	return drawings.map(([id, line]) => {
		const path = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
		path.setAttribute('d', line);
		const { x, y, width, height } = path.getBBox();
		return { id, x, y, width, height };
	});
}, Object.entries(aromaDrawings).map(([id, { line }]) => [id, line]));
await browser.close();

const round = (value) => Number(value.toFixed(1));
const rows = boxes.map(({ id, x, y, width, height }) => {
	const side = Math.max(width, height) + pen;
	return `\t'${id}': [${round(x + (width - side) / 2)}, ${round(y + (height - side) / 2)}, ${round(side)}]`;
});
writeFileSync(
	new URL('../src/lib/design/aroma-frames.ts', import.meta.url),
	`/** Écrit par scripts/measure-aromas.mjs. Le carré qui entoure chaque dessin : gauche, haut, côté. */\nexport const aromaFrames: Record<string, readonly [number, number, number]> = {\n${rows.join(',\n')}\n};\n`
);
