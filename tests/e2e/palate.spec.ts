import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

async function openPalate(page: Page, name = 'Vin rouge') {
	await page.goto('/deguster');
	await page.getByRole('button', { name }).click();
	await page.getByRole('link', { name: 'La bouche', exact: true }).click();
	await expect(page).toHaveURL(/\/deguster\/bouche$/);
}

test('un rouge a cinq sensations, un blanc n’a pas de tanins', async ({ page }) => {
	await openPalate(page);
	await expect(page.getByRole('group', { name: 'Sensations' }).getByRole('button')).toHaveCount(5);
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Recommencer' }).click();
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await page.getByRole('link', { name: 'La bouche', exact: true }).click();
	await expect(page.getByRole('group', { name: 'Sensations' }).getByRole('button')).toHaveCount(4);
	await expect(page.getByRole('button', { name: /Tanins/ })).toHaveCount(0);
});

test('on étire la goutte du doigt, le réglage est conservé', async ({ page }) => {
	await openPalate(page);
	const drop = (await page.locator('[data-palate-shape]').boundingBox())!;
	const [x, y] = [drop.x + drop.width / 2, drop.y + drop.height / 2];
	await page.mouse.move(x, y - 20);
	await page.mouse.down();
	await page.mouse.move(x, drop.y + 2, { steps: 5 });
	await page.mouse.up();
	await expect(page.getByRole('slider', { name: 'Corps' })).toHaveValue('5');
	await page.reload();
	await expect(page.getByRole('slider', { name: 'Corps' })).toHaveValue('5');
});

test('chaque sensation se règle au clavier', async ({ page }) => {
	await openPalate(page);
	await page.getByRole('button', { name: /Acidité/ }).click();
	const slider = page.getByRole('slider', { name: 'Acidité' });
	await slider.press('ArrowRight');
	await expect(slider).toHaveAttribute('aria-valuetext', '4 sur 5');
});

test('on circule entre les étapes, un lien direct sans fiche ramène au choix', async ({ page }) => {
	await openPalate(page);
	await page.getByRole('navigation', { name: 'Étapes' }).getByRole('link', { name: 'La robe' }).click();
	await expect(page).toHaveURL(/\/deguster\/robe$/);
	await page.evaluate(() => localStorage.clear());
	await page.goto('/deguster/bouche');
	await expect(page).toHaveURL(/\/deguster$/);
});

test.describe('petit téléphone', () => {
	test.use({ viewport: { width: 375, height: 667 } });
	test('la bouche tient sans défiler', async ({ page }) => {
		await openPalate(page);
		const barTop = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!.y;
		for (const control of await page.getByRole('main').locator('button, a, input').all()) {
			const box = (await control.boundingBox())!;
			expect(box.height).toBeGreaterThanOrEqual(44);
			expect(box.y + box.height).toBeLessThanOrEqual(barTop);
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(375);
		}
	});
});
