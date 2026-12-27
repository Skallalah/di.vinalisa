import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

async function openPalate(page: Page, name = 'Vin rouge') {
	await page.goto('/deguster');
	await page.getByRole('button', { name }).click();
	await page.getByRole('link', { name: 'Étape 2, La structure' }).click();
	await expect(page).toHaveURL(/\/deguster\/bouche$/);
}

test('un rouge a cinq sensations, un blanc n’a pas de tanins', async ({ page }) => {
	await openPalate(page);
	await expect(page.getByRole('group', { name: 'Sensations' }).getByRole('slider')).toHaveCount(5);
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Recommencer' }).click();
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await page.getByRole('link', { name: 'Étape 2, La structure' }).click();
	await expect(page.getByRole('group', { name: 'Sensations' }).getByRole('slider')).toHaveCount(4);
	await expect(page.getByRole('slider', { name: 'Tanins' })).toHaveCount(0);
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
	// Le rond qu'on vient de placer porte sa note.
	await expect(page.locator('[data-palate-shape] .active')).toHaveText('5');
	await page.reload();
	await expect(page.getByRole('slider', { name: 'Corps' })).toHaveValue('5');
});

test('chaque sensation se règle au clavier', async ({ page }) => {
	await openPalate(page);
	const slider = page.getByRole('slider', { name: 'Acidité' });
	await slider.press('ArrowRight');
	await expect(slider).toHaveAttribute('aria-valuetext', '4 sur 5');
	await expect(page.locator('[data-palate-shape] .active')).toHaveText('4');
});

test('les ronds suffisent pour avancer : aucun bouton n’annonce l’étape suivante', async ({ page }) => {
	await openPalate(page);
	const main = page.getByRole('main');
	await expect(main.getByRole('navigation', { name: 'Étapes' }).getByRole('link')).toHaveCount(5);
	await expect(main.getByRole('link', { name: 'La longueur', exact: true })).toHaveCount(0);
	await expect(main.locator('[data-universe]')).toHaveAttribute('data-universe', 'tasting');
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
	test('la structure tient sans défiler', async ({ page }) => {
		await openPalate(page);
		const barTop = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!.y;
		for (const control of await page.getByRole('main').locator('button, a, label').all()) {
			const box = (await control.boundingBox())!;
			expect(box.height).toBeGreaterThanOrEqual(44);
			expect(box.y + box.height).toBeLessThanOrEqual(barTop);
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(375);
		}
	});
});
