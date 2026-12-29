// Grave les cinq portraits, détourés à côté de ce fichier, en cinq tons de la charte sur un fond clair.
// usage : node scripts/portraits/render.mjs   (demande ImageMagick ; voir docs/dessins.md)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { trace } from './engrave.mjs';

const side = 900;
/** De la demi-teinte à l'ombre : terre cuite claire, terre cuite, bordeaux, bordeaux presque noir. La lumière est blanche. */
const inks = ['#E2BDB4', '#B66A63', '#651B1B', '#26080A'];
/** Les taches plus petites disparaissent. */
const smallest = [5, 3, 3, 10];
const portraits = JSON.parse(readFileSync(new URL('./people.json', import.meta.url), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'portraits-'));

for (const [name, { levels, blur, tones }] of Object.entries(portraits)) {
	const source = fileURLToPath(new URL(`./${name}.webp`, import.meta.url));
	const read = (...options) => {
		const raw = join(work, `${name}.gray`);
		execFileSync('magick', [source, ...options, '-depth', '8', `gray:${raw}`]);
		return readFileSync(raw);
	};
	const figure = read('-alpha', 'extract', '-blur', '0x1.5');
	const gray = read('-alpha', 'off', '-colorspace', 'gray', ...levels.split(' '), '-kuwahara', '3', '-blur', `0x${blur}`);
	// Autour du personnage : rien.
	for (let index = 0; index < gray.length; index++) {
		const part = Math.min(1, Math.max(0, (figure[index] - 90) / 75));
		gray[index] = Math.round(gray[index] * part + 255 * (1 - part));
	}
	const layers = [['#fff', trace(figure, side, 128, false, 20, 1.4)], ...tones.map((tone, index) => [inks[index], trace(gray, side, tone, true, smallest[index], 1.5)])];
	writeFileSync(
		new URL(`../../static/portraits/${name}.svg`, import.meta.url),
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><clipPath id="m"><circle cx="100" cy="100" r="98"/></clipPath><circle cx="100" cy="100" r="98" fill="#E6DBD1"/><g fill-rule="evenodd" clip-path="url(#m)">${layers.map(([ink, d]) => `<path fill="${ink}" d="${d}"/>`).join('')}</g><circle cx="100" cy="100" r="98" fill="none" stroke="#fff" stroke-width="3"/></svg>`
	);
}
