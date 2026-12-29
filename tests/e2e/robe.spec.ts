import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

async function openRobe(page: Page, name = 'Vin rouge') {
	await page.goto('/deguster');
	await page.getByRole('button', { name }).click();
	await expect(page).toHaveURL(/\/deguster\/robe$/);
}

test('les teintes proposées suivent la couleur du vin', async ({ page }) => {
	await openRobe(page);
	await expect(page.getByRole('radio')).toHaveCount(4);
	for (const name of ['Pourpre', 'Grenat', 'Rubis', 'Tuilé'])
		await expect(page.getByRole('radio', { name })).toBeAttached();
	await expect(page.getByRole('radio', { name: 'Grenat' })).toBeChecked();
});

test('l’intensité se règle au clavier et au toucher, sans dépasser l’échelle', async ({ page }) => {
	await openRobe(page);
	await expect(page.getByRole('button', { name: 'Intensité' })).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('button', { name: 'Limpidité' })).toHaveAttribute('aria-pressed', 'false');
	const slider = page.getByRole('slider', { name: 'Intensité' });
	await expect(slider).toHaveAttribute('aria-valuetext', '3 sur 5');
	await slider.press('ArrowRight');
	await expect(slider).toHaveValue('4');
	const box = (await slider.boundingBox())!;
	await slider.click({ position: { x: box.width - 6, y: box.height / 2 } });
	await expect(slider).toHaveValue('5');
	await slider.press('ArrowRight');
	await expect(slider).toHaveValue('5');
	await expect(slider).toHaveAttribute('aria-valuetext', '5 sur 5');
});

test('les trois réglages sont conservés après rechargement', async ({ page }) => {
	await openRobe(page, 'Vin blanc');
	for (const [name, key, value] of [
		['Intensité', 'ArrowLeft', '2'],
		['Limpidité', 'ArrowRight', '5'],
		['Viscosité', 'ArrowRight', '4']
	]) {
		await page.getByRole('button', { name }).click();
		await page.getByRole('slider', { name }).press(key);
		await expect(page.getByRole('slider', { name })).toHaveValue(value);
	}
	await page.reload();
	for (const [name, value] of [['Intensité', '2'], ['Limpidité', '5'], ['Viscosité', '4']]) {
		await page.getByRole('button', { name }).click();
		await expect(page.getByRole('slider', { name })).toHaveValue(value);
	}
});

test('terminer ramène à la collection, d’où l’on peut reprendre', async ({ page }) => {
	await openRobe(page);
	await page.getByRole('link', { name: 'Finir plus tard' }).click();
	await expect(page).toHaveURL(/\/collection$/);
	await expect(page.getByRole('button', { name: 'À reprendre' })).toBeVisible();
});

test.describe('petit téléphone', () => {
	test.use({ viewport: { width: 375, height: 667 } });
	test('tout tient sans défiler, avec des zones faciles à toucher', async ({ page }) => {
		await openRobe(page);
		const controls = [
			page.getByText('Tuilé'),
			page.getByRole('button', { name: 'Viscosité' }),
			page.getByRole('slider'),
			page.getByRole('link', { name: 'Finir plus tard' })
		];
		const barTop = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!.y;
		for (const control of controls) {
			const box = (await control.boundingBox())!;
			expect(box.y + box.height).toBeLessThanOrEqual(barTop);
			expect(box.height).toBeGreaterThanOrEqual(44);
		}
		expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
	});
});
