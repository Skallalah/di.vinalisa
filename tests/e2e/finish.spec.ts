import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

async function openFinish(page: Page) {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('link', { name: 'Étape 2, La structure' }).click();
	await page.getByRole('link', { name: 'Étape 3, La longueur' }).click();
	await expect(page).toHaveURL(/\/deguster\/longueur$/);
}
const at = (page: Page, second: number) => page.getByRole('slider', { name: `Intensité à ${second} secondes`, exact: true });
const duration = (page: Page) => page.locator('[data-finish-length]');

test('on tire un cercle vers le haut, la durée s’allonge et reste après rechargement', async ({ page }) => {
	await openFinish(page);
	await expect(duration(page)).toContainText('Moyenne');
	const middle = await at(page, 6).inputValue();
	const box = (await page.locator('[data-finish-curve]').boundingBox())!;
	const lastX = box.x + box.width - 27;
	await page.mouse.move(lastX, box.y + box.height - 70);
	await page.mouse.down();
	// Le doigt dévie vers la gauche : seul le cercle attrapé bouge.
	await page.mouse.move(lastX - 140, box.y + 30, { steps: 6 });
	await page.mouse.up();
	await expect(at(page, 10)).toHaveValue('10');
	await expect(at(page, 6)).toHaveValue(middle);
	await expect(duration(page)).toContainText('10+');
	await page.reload();
	await expect(at(page, 10)).toHaveValue('10');
	await expect(duration(page)).toContainText('Longue');
});

test('l’intensité se lit à gauche, de 0 à 10, et dans chaque rond', async ({ page }) => {
	await openFinish(page);
	const curve = page.locator('[data-finish-curve] svg');
	for (const text of ['Intensité', 'Secondes']) await expect(curve.getByText(text, { exact: true })).toBeVisible();
	await expect(page.getByText(/après avoir avalé/)).toHaveCount(0);
	await expect(page.getByRole('slider')).toHaveCount(6);
	await expect(curve.locator('.handle').first()).toHaveText(await at(page, 0).inputValue());
});

test('chaque seconde se règle au clavier', async ({ page }) => {
	await openFinish(page);
	const before = Number(await at(page, 4).inputValue());
	await at(page, 4).press('ArrowUp');
	await expect(at(page, 4)).toHaveValue(String(before + 1));
});

test.describe('petit téléphone', () => {
	test.use({ viewport: { width: 375, height: 667 } });
	test('la courbe et la suite tiennent sans défiler', async ({ page }) => {
		await openFinish(page);
		const barTop = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!.y;
		const next = (await page.getByRole('link', { name: 'Étape 4, Les arômes' }).boundingBox())!;
		expect(next.y + next.height).toBeLessThanOrEqual(barTop);
		expect((await page.locator('[data-finish-curve]').boundingBox())!.height).toBeGreaterThan(180);
	});
});
