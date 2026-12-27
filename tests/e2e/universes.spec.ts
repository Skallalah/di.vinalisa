import { expect, test } from '@playwright/test';

/** « Six catégories, six couleurs » : la même catégorie a partout la même couleur, quel que soit le vin. */
const paper = 'rgb(248, 247, 245)';
const wine = 'rgb(101, 27, 27)';
const linen = 'rgb(237, 231, 224)';
const brown = 'rgb(139, 104, 88)';
const pages: [string, string][] = [
	['/regions', paper],
	['/regions/loire', paper],
	['/regions/provence', paper],
	['/ressources/rubrique/apprendre', paper],
	['/ressources/vinification', paper],
	['/deguster', wine],
	['/ressources/cepages/chardonnay', wine],
	['/ressources/cepages/pinot-noir', wine],
	['/ressources/robe-des-blancs', wine],
	['/ressources/robe-des-rouges', wine],
	['/compte', paper],
	['/compte/regions/loire', paper],
	['/compte/niveau', paper],
	['/compte/capsules', paper],
	['/compte/regions', paper],
	['/compte/regions/loire/touraine/chinon', paper],
	['/compte/degustations', 'rgb(0, 0, 0)'],
	['/compte/amis', linen],
	['/actus', linen],
	['/actus/hugo-bandol', linen],
	['/actus/camille-cheverny', linen],
	['/collection', brown],
	['/collection/creisses', brown],
	['/collection/arbois', brown],
	['/ressources/julhes-saint-martin', brown],
	['/ressources/anecdotes', 'rgb(182, 106, 99)'],
	['/ressources/quiz', 'rgb(166, 166, 166)'],
	['/ressources/gazette', 'rgb(0, 0, 0)'],
	['/soiree/organiser', 'rgb(0, 0, 0)']
];

test('le fond dit la catégorie, jamais le type de vin', async ({ page }) => {
	for (const [path, color] of pages) {
		await page.goto(path);
		await expect(page.locator('main .gradient').first(), path).toHaveCSS('background-color', color);
	}
});

test('changer de région dans la collection ne change pas la couleur de la page', async ({ page }) => {
	await page.goto('/collection');
	const ground = page.locator('main .gradient').first();
	for (let i = 0; i < 4; i++) {
		await page.getByRole('button', { name: 'Groupe suivant' }).click();
		await page.waitForTimeout(500);
		await expect(ground).toHaveCSS('background-color', brown);
	}
});

test('la production d’une région se lit dans de vrais verres, déjà servis et immobiles', async ({ page }) => {
	await page.goto('/regions/provence');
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
