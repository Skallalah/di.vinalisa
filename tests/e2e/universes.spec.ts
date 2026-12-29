import { expect } from '@playwright/test';
import { test } from './app.ts';

/** « Six catégories, six couleurs » : la même catégorie a partout la même couleur, quel que soit le vin. */
const paper = 'rgb(248, 247, 245)';
const wine = 'rgb(101, 27, 27)';
const linen = 'rgb(237, 231, 224)';
const brown = 'rgb(139, 104, 88)';
const pages: [string, string][] = [
	['/regions', linen],
	['/regions/loire', linen],
	['/regions/provence', linen],
	['/ressources/rubrique/apprendre', paper],
	['/ressources/vinification', linen],
	['/ressources/aoc', linen],
	['/ressources/bouteille', linen],
	['/deguster', 'rgb(245, 234, 227)'],
	['/ressources/cepages/chardonnay', wine],
	['/ressources/cepages/pinot-noir', wine],
	['/ressources/observer-la-robe', wine],
	['/ressources/trouver-une-bouteille', brown],
	['/compte', paper],
	['/compte/niveau', paper],
	['/compte/capsules', paper],
	['/compte/degustations', 'rgb(0, 0, 0)'],
	['/compte/amis', paper],
	['/actus', linen],
	['/actus/hugo-bandol', wine],
	['/actus/camille-cheverny', wine],
	['/collection', brown],
	['/collection/creisses', brown],
	['/collection/arbois', brown],
	['/ressources/nouveaux-lieux', brown],
	['/ressources/anecdotes', 'rgb(182, 106, 99)'],
	['/ressources/quiz', 'rgb(166, 166, 166)'],
	['/ressources/gazette', 'rgb(0, 0, 0)'],
	['/soiree/rejoindre', 'rgb(245, 234, 227)'],
	['/soiree/organiser', 'rgb(245, 234, 227)']
];

for (const [path, color] of pages) {
	test(`${path} : le fond dit la catégorie, jamais le type de vin`, async ({ page }) => {
		await page.goto(path);
		await expect(page.locator('main .gradient').first()).toHaveCSS('background-color', color);
	});
}

test('changer de région dans la collection ne change pas la couleur de la page', async ({ page }) => {
	await page.goto('/collection');
	const ground = page.locator('main .gradient').first();
	for (let i = 0; i < 4; i++) {
		await page.getByRole('navigation', { name: 'Régions' }).getByRole('button').nth(i + 1).click();
		await page.waitForTimeout(500);
		await expect(ground).toHaveCSS('background-color', brown);
	}
});

test('la production d’une région se lit dans de vrais verres, déjà servis et immobiles', async ({ page }) => {
	await page.goto('/regions/provence');
	await page.getByRole('tab', { name: 'Terroir' }).click();
	const list = page.getByRole('list', { name: 'Ce que la région produit' });
	await list.scrollIntoViewIfNeeded();
	await expect(list.getByRole('listitem')).toHaveCount(3);
	await expect(list).toContainText('89');
	const glasses = list.locator('[data-renderer]');
	await expect(glasses).toHaveCount(3);
	if ((await glasses.first().getAttribute('data-renderer')) !== 'webgl') return;
	const picture = () => list.locator('canvas').evaluateAll((all) => all.map((canvas) => (canvas as HTMLCanvasElement).toDataURL()));
	await page.waitForTimeout(1200);
	const before = await picture();
	await page.waitForTimeout(500);
	expect(await picture()).toEqual(before);
	expect(new Set(before).size).toBe(3);
});

test('les actus, les ressources et les régions s’ouvrent sur un bandeau de même hauteur', async ({ page }) => {
	const heights: number[] = [];
	for (const [path, color] of [['/actus', wine], ['/ressources', 'rgb(0, 0, 0)'], ['/regions', 'rgb(0, 0, 0)']]) {
		await page.goto(path);
		const band = page.locator('main header').first();
		await expect(band).toHaveCSS('background-color', color);
		heights.push((await band.boundingBox())!.height);
	}
	expect(new Set(heights).size).toBe(1);
});
