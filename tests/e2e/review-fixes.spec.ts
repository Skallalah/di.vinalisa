import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

/** Simule un appareil qui n'affiche qu'une image toutes les `interval` millisecondes. */
async function limitFrames(page: Page, interval: number) {
	await page.addInitScript((interval) => {
		window.requestAnimationFrame = (callback) =>
			window.setTimeout(() => callback(performance.now()), interval - (performance.now() % interval));
		window.cancelAnimationFrame = (id) => window.clearTimeout(id);
	}, interval);
}
async function hideWebGl(page: Page) {
	await page.addInitScript(() => {
		const getContext = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
			return args[0] === 'webgl2' ? null : Reflect.apply(getContext, this, args);
		} as typeof getContext;
	});
}

test('partir ailleurs juste après avoir choisi un vin est respecté', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.evaluate(() => document.querySelector<HTMLElement>('nav a[href$="/ressources"]')!.click());
	await page.waitForTimeout(700);
	await expect(page).toHaveURL(/\/ressources$/);
});

test('à 30 images par seconde, le verre garde sa netteté', async ({ page }) => {
	await limitFrames(page, 33.4);
	await page.goto('/deguster');
	const canvas = page.locator('[data-renderer=webgl] canvas').first();
	const sharpness = () => canvas.evaluate((element: HTMLCanvasElement) => element.width / element.clientWidth);
	await expect.poll(sharpness).toBeGreaterThan(1.9);
	await page.waitForTimeout(2500);
	expect(await sharpness()).toBeGreaterThan(1.9);
});

test('un appareil trop lent n’est pas mis à l’épreuve à chaque écran', async ({ page }) => {
	await limitFrames(page, 110);
	await page.goto('/deguster');
	await expect(page.locator('[data-renderer=image]')).toHaveCount(2, { timeout: 9000 });
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await expect(page).toHaveURL(/robe$/);
	await expect(page.locator('[data-renderer]')).toHaveAttribute('data-renderer', 'image', { timeout: 800 });
});

test.describe('petit téléphone sans WebGL', () => {
	test.use({ viewport: { width: 375, height: 667 } });
	test('la photo de la robe ne recouvre pas l’interface', async ({ page }) => {
		await hideWebGl(page);
		await page.goto('/deguster');
		await page.getByRole('button', { name: 'Vin rouge' }).click();
		await expect(page).toHaveURL(/robe$/);
		await expect(page.getByText('incline le verre du doigt')).toBeHidden();
		await page.waitForTimeout(500);
		const photo = (await page.locator('[data-renderer] img').boundingBox())!;
		const header = (await page.locator('header').boundingBox())!;
		const hue = (await page.getByText('Pourpre').boundingBox())!;
		expect(photo.y).toBeGreaterThanOrEqual(header.y + header.height - 12);
		expect(photo.y + photo.height).toBeLessThanOrEqual(hue.y + 8);
	});
});

test.describe('téléphone couché', () => {
	test.use({ viewport: { width: 844, height: 390 } });
	test('la robe reste lisible et réglable', async ({ page }) => {
		await page.goto('/deguster');
		await page.getByRole('button', { name: 'Vin rouge' }).click();
		await expect(page).toHaveURL(/robe$/);
		const header = (await page.locator('header').boundingBox())!;
		const hue = (await page.getByText('Pourpre').boundingBox())!;
		expect(hue.y - header.y - header.height).toBeGreaterThan(60);
		await page.getByRole('link', { name: 'Finir plus tard' }).click();
		await expect(page).toHaveURL(/\/collection$/);
	});
});
