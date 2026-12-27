import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

async function openRobe(page: Page) {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await expect(page).toHaveURL(/\/deguster\/robe$/);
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
	await expect(glass.locator('img')).toHaveAttribute('src', '/di.vinalisa/robes/grenat.webp');
	expect(errors).toEqual([]);
});

test('si le contexte graphique est perdu, la saisie continue', async ({ page }) => {
	await page.addInitScript(() => {
		const original = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
			const context = Reflect.apply(original, this, args);
			if (args[0] === 'webgl2') Object.assign(window, { glassContext: context });
			return context;
		} as typeof original;
	});
	const glass = await openRobe(page);
	await expect(glass).toHaveAttribute('data-renderer', 'webgl');
	await page.evaluate(() => {
		const { glassContext } = window as unknown as { glassContext: WebGL2RenderingContext };
		glassContext.getExtension('WEBGL_lose_context')!.loseContext();
	});
	await expect(glass).toHaveAttribute('data-renderer', 'image');
	await page.getByRole('radio', { name: 'Tuilé' }).check({ force: true });
	await expect(glass.locator('img')).toHaveAttribute('src', '/di.vinalisa/robes/tuile.webp');
});
