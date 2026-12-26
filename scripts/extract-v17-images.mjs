/**
 * Extrait du prototype V17 les images réutilisables, sans exécuter son code.
 * Usage : node scripts/extract-v17-images.mjs <chemin/vers/app.js>
 *
 * La liste est fermée exprès : app.js contient aussi des photos de personnes
 * réelles, qui ne doivent pas entrer dans le dépôt.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const wanted = {
	'arbois.webp': 'bottles/arbois.webp',
	'cheverny.webp': 'bottles/cheverny.webp',
	'brunes.webp': 'bottles/brunes.webp',
	'bandol.webp': 'bottles/bandol.webp',
	'robe-rouge-0.webp': 'robes/pourpre.webp',
	'robe-rouge-1.webp': 'robes/grenat.webp',
	'robe-rouge-2.webp': 'robes/rubis.webp',
	'robe-rouge-3.webp': 'robes/tuile.webp',
	'robe-blanc-0.webp': 'robes/argente.webp',
	'robe-blanc-1.webp': 'robes/jaune-pale.webp',
	'robe-blanc-2.webp': 'robes/jaune-or.webp',
	'robe-blanc-3.webp': 'robes/ambre.webp'
};

const source = await readFile(process.argv[2], 'utf8');
await mkdir('static/bottles', { recursive: true });
await mkdir('static/robes', { recursive: true });

for (const [name, target] of Object.entries(wanted)) {
	const match = source.match(new RegExp(`"${name}":\\s*"data:image/webp;base64,([^"]+)"`));
	if (!match) throw new Error(`Image absente du V17 : ${name}`);
	await writeFile(`static/${target}`, Buffer.from(match[1], 'base64'));
}
