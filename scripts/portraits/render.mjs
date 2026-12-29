// Grave les cinq portraits en trois tons : bordeaux (ombre), le fond de la page (demi-teinte), blanc (lumière).
// usage : node scripts/portraits/render.mjs DOSSIER_DES_SOURCES   (voir docs/dessins.md ; demande ImageMagick)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { trace } from './engrave.mjs';

const sources = process.argv[2];
const side = 900;
const portraits = JSON.parse(readFileSync(new URL('./people.json', import.meta.url), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'portraits-'));

for (const [name, { src, crop, pre, k, b, lo, hi, eps, min, minDark = min }] of Object.entries(portraits)) {
	const raw = join(work, `${name}.gray`);
	execFileSync('magick', [join(sources, src), '-crop', crop, '+repage', '-resize', `${side}x${side}!`, '-colorspace', 'gray', ...pre.split(' '), '-kuwahara', `${k}`, '-blur', `0x${b}`, '-depth', '8', raw]);
	const gray = readFileSync(raw);
	// Hors de la médaille : rien.
	for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (Math.hypot(x - side / 2, y - side / 2) > side * 0.487) gray[y * side + x] = Math.round((lo + hi) / 2);
	const [dark, light] = [trace(gray, side, lo, true, minDark, eps), trace(gray, side, hi, false, min, eps)];
	writeFileSync(new URL(`../../static/portraits/${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill-rule="evenodd"><path fill="#651B1B" d="${dark}"/><path fill="#fff" d="${light}"/></g><circle cx="100" cy="100" r="98.5" fill="none" stroke="#fff" stroke-width="2"/></svg>`);
	console.log(name, dark.length + light.length);
}
