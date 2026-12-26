import { expect, test, type Page } from '@playwright/test';

async function openRobe(page: Page) {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	return page.locator('[data-renderer]');
}

test('le verre est rendu en temps réel', async ({ page }) => {
	const glass = await openRobe(page);
	await expect(glass).toHaveAttribute('data-renderer', 'webgl');
	await expect(glass.locator('canvas')).toBeVisible();
});

test('sans WebGL, une photo de la bonne robe prend le relais', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.addInitScript(() => {
		HTMLCanvasElement.prototype.getContext = () => null;
	});
	const glass = await openRobe(page);
	await expect(glass).toHaveAttribute('data-renderer', 'image');
	await expect(glass.locator('img')).toHaveAttribute('src', '/robes/grenat.webp');
	expect(errors).toEqual([]);
});

test('si le contexte graphique est perdu, la saisie continue', async ({ page }) => {
	const glass = await openRobe(page);
	await expect(glass).toHaveAttribute('data-renderer', 'webgl');
	await glass.locator('canvas').evaluate((canvas: HTMLCanvasElement) =>
		canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext()
	);
	await expect(glass).toHaveAttribute('data-renderer', 'image');
	await page.getByRole('radio', { name: 'Tuilé' }).check({ force: true });
	await expect(glass.locator('img')).toHaveAttribute('src', '/robes/tuile.webp');
});
