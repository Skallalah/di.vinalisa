import { expect } from '@playwright/test';
import { test } from './app.ts';

test('le fil montre soirées, bouteilles et lieux en petit', async ({ page }) => {
	await page.goto('/actus');
	const items = page.getByRole('main').getByRole('listitem');
	await expect(items).toHaveCount(7);
	for (const text of ['a reçu', 'a goûté', 'a visité']) await expect(items.filter({ hasText: text }).first()).toBeVisible();
	for (const item of await items.all()) expect((await item.boundingBox())!.height).toBeLessThanOrEqual(200);
});

test('une soirée s’ouvre en grand avec ses photos, ses amis et ses vins', async ({ page }) => {
	await page.goto('/actus');
	await page.getByRole('link', { name: /Autour de la Loire/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Autour de la Loire' })).toBeVisible();
	await expect(page.getByRole('list', { name: 'Photos' }).getByRole('img')).toHaveCount(3);
	for (const name of ['Manon L.', 'Camille R.', 'Jules M.', 'Inès B.', 'Hugo T.'])
		await expect(page.getByText(name).first()).toBeAttached();
	await page.getByRole('link', { name: /^Cheverny/ }).click();
	await expect(page).toHaveURL(/\/collection\/cheverny$/);
});

test('une bouteille s’ouvre en grand, le retour ramène au même endroit', async ({ page }) => {
	await page.goto('/actus');
	const bandol = page.getByRole('link', { name: /Bandol/ });
	await bandol.scrollIntoViewIfNeeded();
	const before = await page.evaluate(() => scrollY);
	await bandol.click();
	await expect(page.getByRole('heading', { level: 1, name: 'Bandol' })).toBeVisible();
	expect((await page.getByRole('main').locator('article').boundingBox())!.height).toBeGreaterThan(500);
	await page.getByRole('link', { name: 'Retour aux actus' }).click();
	await expect(page).toHaveURL(/\/actus$/);
	await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, -1);
});

test('un lieu s’ouvre, une adresse inconnue ramène au fil', async ({ page }) => {
	await page.goto('/actus');
	await page.getByRole('link', { name: /La Contre-étiquette/ }).click();
	await expect(page.getByText('Bar à vins, Lyon')).toBeVisible();
	await page.goto('/actus/inconnue');
	await page.getByRole('link', { name: 'Voir les actus' }).click();
	await expect(page).toHaveURL(/\/actus$/);
});
