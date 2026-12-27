import { expect } from '@playwright/test';
import { test } from './app.ts';

const map = 'Carte des régions';

test('la France entière tient à l’écran, avec ses douze régions', async ({ page }) => {
	await page.goto('/regions');
	const links = page.getByRole('navigation', { name: map }).getByRole('link');
	await expect(links).toHaveCount(12);
	const { width, height } = page.viewportSize()!;
	for (const link of await links.all()) {
		const box = (await link.boundingBox())!;
		expect(box.x, (await link.textContent())!).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(width);
		expect(box.y + box.height).toBeLessThanOrEqual(height);
	}
	await expect(page.getByText('8 régions sur 12')).toBeVisible();
});

test('un seul appui ouvre la région, par son nom ou sur la carte', async ({ page }) => {
	await page.goto('/regions');
	await page.getByRole('link', { name: /^Alsace/ }).click();
	await expect(page).toHaveURL(/\/regions\/alsace$/);
	await page.getByRole('link', { name: 'Retour à la carte' }).click();
	await expect(page).toHaveURL(/\/regions$/);
	const provence = (await page.locator('[data-region="Provence"]').boundingBox())!;
	await page.mouse.click(provence.x + provence.width * 0.6, provence.y + provence.height * 0.5);
	await expect(page.getByRole('heading', { level: 1, name: 'Provence' })).toBeVisible();
});

test('les onglets montrent une partie à la fois', async ({ page }) => {
	await page.goto('/regions/alsace');
	await expect(page.getByRole('tabpanel')).toHaveCount(1);
	await expect(page.getByRole('list', { name: 'Millésimes' }).getByRole('listitem')).toHaveCount(12);
	await page.getByRole('tab', { name: 'Cépages' }).click();
	await expect(page.getByRole('list', { name: 'Millésimes' })).toHaveCount(0);
	const shares = page.getByRole('list', { name: 'Part de chaque cépage' });
	await expect(shares.getByRole('listitem')).toHaveCount(7);
	await page.getByRole('tab', { name: 'Cépages' }).press('ArrowRight');
	await expect(page.getByRole('tab', { name: 'Bouteilles' })).toBeFocused();
	await expect(page.getByRole('list', { name: 'Mes bouteilles de la région' }).getByRole('link')).toHaveCount(2);
});

test('sur la carte, une bouteille mène à sa fiche ; au retour, l’onglet est le même', async ({ page }) => {
	await page.goto('/regions/loire');
	await page.getByRole('tab', { name: 'AOC' }).click();
	await expect(page.getByRole('img', { name: '20 % goûtées' })).toBeVisible();
	const bottles = page.getByRole('list', { name: 'Mes bouteilles sur la carte' }).getByRole('link');
	await expect(bottles).toHaveCount(5);
	const { width } = page.viewportSize()!;
	for (const bottle of await bottles.all()) {
		const box = (await bottle.boundingBox())!;
		expect(box.x).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(width);
	}
	await bottles.filter({ has: page.locator('[data-bottle="cheverny"]') }).click();
	await expect(page).toHaveURL(/\/collection\/cheverny$/);
	await page.goBack();
	await expect(page.getByRole('tab', { name: 'AOC' })).toHaveAttribute('aria-selected', 'true');
});

test('une région sans données garde ses titres et le signale', async ({ page }) => {
	await page.goto('/regions/savoie');
	for (const name of ['En chiffres', 'La production', 'Millésimes']) await expect(page.getByRole('heading', { name })).toBeVisible();
	await expect(page.getByText('Pas de donnée à date')).toHaveCount(6);
});
