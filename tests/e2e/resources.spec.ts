import { expect, test } from '@playwright/test';

test('chaque fiche s’ouvre, de la première à la dernière', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', ({ message }) => errors.push(message));
	await page.goto('/ressources');
	await page.getByRole('link', { name: /^Cépage/ }).click();
	const titles = new Set<string>();
	for (let i = 0; i < 15; i++) {
		titles.add((await page.getByRole('heading', { level: 1 }).textContent())!);
		await expect(page.getByText(/^Source/)).toBeAttached();
		const width = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(width, [...titles].at(-1)).toBeLessThanOrEqual(0);
		const url = page.url();
		await page.getByRole('link', { name: /^(Fiche suivante|Tu as tout parcouru)/ }).dispatchEvent('click');
		await expect(page).not.toHaveURL(url);
	}
	expect(titles.size).toBe(15);
	await expect(page).toHaveURL(/\/ressources$/);
	expect(errors).toEqual([]);
});

test('la robe évolue avec le temps', async ({ page }) => {
	await page.goto('/ressources/robe-des-rouges');
	await expect(page.getByRole('heading', { name: 'Pourpre' })).toBeVisible();
	const slider = page.getByRole('slider', { name: 'Évolution de la robe' });
	await slider.fill('3');
	await expect(page.getByRole('heading', { name: 'Tuilé' })).toBeVisible();
	await expect(slider).toHaveAttribute('aria-valuetext', 'Tuilé, plus de 15 ans');
});

test('la vinification se suit étape par étape, dans les trois couleurs', async ({ page }) => {
	await page.goto('/ressources/vinification');
	await page.getByRole('button', { name: 'Étape suivante' }).click();
	await expect(page.getByRole('heading', { name: 'Foulage' })).toBeVisible();
	await page.getByRole('button', { name: 'Blanc' }).click();
	await expect(page.getByRole('heading', { name: 'Pressurage rapide' })).toBeVisible();
});

test('le quiz se joue jusqu’au score, une seule réponse par question', async ({ page }) => {
	await page.goto('/ressources/quiz');
	for (let i = 1; i <= 5; i++) {
		await expect(page.getByText(`Question ${i} sur 5`)).toBeVisible();
		const options = page.getByRole('listitem').getByRole('button');
		await expect(options).toHaveCount(4);
		await options.first().click();
		await options.last().click({ force: true });
		await expect(page.locator('.wrong')).toHaveCount(await page.getByText('Bien vu').count() ? 0 : 1);
		await page.getByRole('button', { name: i === 5 ? 'Voir mon score' : 'Suivante' }).click();
	}
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^[0-5]\s*sur 5$/);
	await page.getByRole('button', { name: 'Rejouer' }).click();
	await expect(page.getByText('Question 1 sur 5')).toBeVisible();
});

test('la Gazette raconte chaque dégustation et annonce les PDF', async ({ page }) => {
	await page.goto('/ressources/gazette');
	await expect(page.getByText('À venir')).toHaveCount(3);
	await page.getByRole('link', { name: /numéro 3/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Dégustation 3' })).toBeVisible();
	const wines = page.getByRole('list', { name: 'Les vins' }).getByRole('link');
	await expect(wines).toHaveCount(4);
	await wines.first().click();
	await expect(page).toHaveURL(/\/collection\//);
});

test('la bouteille du quiz se tient au centre de l’écran', async ({ page }) => {
	await page.goto('/ressources/quiz');
	const image = page.locator('[data-bottle] img').first();
	await image.evaluate((node: HTMLImageElement) => node.decode());
	await page.waitForTimeout(900);
	const box = (await image.boundingBox())!;
	expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(4);
});
