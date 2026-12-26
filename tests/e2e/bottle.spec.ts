import { expect, test } from '@playwright/test';

test('la collection montre les quatre bouteilles', async ({ page }) => {
	await page.goto('/collection');
	const shelf = page.getByRole('list', { name: 'Mes bouteilles' });
	await expect(shelf.getByRole('link')).toHaveCount(4);
	for (const title of ['Arbois', 'Cheverny', 'Les Brunes', 'Bandol'])
		await expect(shelf.getByRole('link', { name: title })).toBeAttached();
});

test('toucher une bouteille ouvre sa fiche, et le retour ramène à la collection', async ({ page }) => {
	await page.goto('/collection');
	await page.getByRole('link', { name: 'Arbois' }).click();
	await expect(page).toHaveURL(/\/collection\/arbois$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Arbois' })).toBeVisible();
	await expect(page.getByRole('img', { name: /Bouteille Arbois/ })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('list', { name: 'Mes bouteilles' })).toBeVisible();
});

test('la transition entre bouteilles ne retarde pas les touches', async ({ page }) => {
	await page.goto('/collection');
	await page.getByRole('link', { name: 'Arbois' }).click();
	await page.getByRole('link', { name: 'Retour à la collection' }).click({ force: true });
	await expect(page).toHaveURL(/\/collection$/);
});

test('on retrouve la collection sur la bouteille quittée', async ({ page }) => {
	await page.goto('/collection');
	await page.getByRole('link', { name: 'Bandol' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Bandol' })).toBeVisible();
	await page.getByRole('link', { name: 'Retour à la collection' }).click();
	await expect(page.getByRole('img', { name: /Bouteille Bandol/ })).toBeInViewport({ ratio: 0.9 });
	await expect(page.getByRole('img', { name: /Bouteille Arbois/ })).not.toBeInViewport();
});

test('la fiche révèle toutes les informations au scroll', async ({ page }) => {
	await page.goto('/collection/arbois');
	const facts = page.getByRole('definition');
	await expect(facts).toHaveCount(7);
	const text = (await facts.allInnerTexts()).join('|').replace(/\s/g, ' ');
	for (const value of ['Jura', 'Chardonnay', '2024', 'Fumey Chatelain', 'Marin Fumey', '19,20 €'])
		expect(text).toContain(value);
	await page.evaluate(() => {
		const scene = document.querySelector('.scene')!;
		scrollTo(0, scene.getBoundingClientRect().bottom + scrollY - innerHeight);
	});
	await expect
		.poll(() => facts.evaluateAll((all) => all.map((fact) => getComputedStyle(fact.parentElement!).opacity)))
		.toEqual(Array(7).fill('1'));
});

test('une fiche se rouvre directement, un vin inconnu renvoie vers la collection', async ({ page }) => {
	await page.goto('/collection/bandol');
	await page.reload();
	await expect(page.getByRole('heading', { level: 1, name: 'Bandol' })).toBeVisible();
	await page.goto('/collection/inconnu');
	await expect(page.getByRole('heading', { name: 'Bouteille introuvable' })).toBeVisible();
	await page.getByRole('link', { name: 'Voir ma collection' }).click();
	await expect(page).toHaveURL(/\/collection$/);
});

test.describe('animations réduites', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });
	test('tout est lisible sans mouvement', async ({ page }) => {
		await page.goto('/collection/arbois');
		const facts = page.getByRole('definition');
		await expect(facts).toHaveCount(7);
		expect(await facts.evaluateAll((all) => all.map((fact) => getComputedStyle(fact.parentElement!).opacity))).toEqual(Array(7).fill('1'));
		expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
	});
});
