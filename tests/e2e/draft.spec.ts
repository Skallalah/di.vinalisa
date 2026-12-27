import { expect } from '@playwright/test';
import { test } from './app.ts';

test('on consulte une ressource puis on reprend au même endroit', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('radio', { name: 'Tuilé' }).check({ force: true });
	await expect(page.getByRole('link', { name: /Reprendre/ })).toBeHidden();
	await page.getByRole('link', { name: 'Ressources' }).click();
	await expect(page).toHaveURL(/\/ressources$/);
	await page.reload();
	await page.getByRole('link', { name: /Reprendre/ }).click();
	await expect(page).toHaveURL(/\/deguster\/robe$/);
	await expect(page.getByRole('radio', { name: 'Tuilé' })).toBeChecked();
});

test('démarre sans crypto.randomUUID ni stockage', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(crypto, 'randomUUID', { value: undefined });
		const blocked = () => {
			throw new DOMException('bloqué');
		};
		Storage.prototype.setItem = blocked;
		Storage.prototype.getItem = blocked;
		Storage.prototype.removeItem = blocked;
	});
	await page.goto('/deguster');
	// Rien n'est retenu : le portail s'ouvre, puis rend la page demandée.
	await page.getByRole('button', { name: 'Entrer sans compte' }).click();
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await expect(page.getByRole('radio', { name: 'Jaune pâle' })).toBeChecked();
});

test('ouvrir la robe sans brouillon ramène au choix du vin', async ({ page }) => {
	await page.goto('/deguster/robe');
	await expect(page).toHaveURL(/\/deguster$/);
});

test('on peut recommencer un brouillon', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await expect(page).toHaveURL(/\/deguster\/robe$/);
	await page.goto('/deguster');
	await expect(page.getByRole('link', { name: /Reprendre/ })).toBeVisible();
	await page.getByRole('button', { name: 'Recommencer' }).click();
	await expect(page.getByRole('link', { name: /Reprendre/ })).toBeHidden();
	await expect(page.getByRole('button', { name: 'Vin rouge' })).toBeVisible();
});

test.describe('petit téléphone', () => {
	// Sans animation : pendant son arrivée, le bandeau est encore plus bas que sa place.
	test.use({ viewport: { width: 375, height: 667 }, contextOptions: { reducedMotion: 'reduce' } });
	test('le bandeau de reprise ne cache rien d’utile', async ({ page }) => {
		await page.goto('/deguster');
		await page.getByRole('button', { name: 'Vin rouge' }).click();
		await expect(page).toHaveURL(/robe$/);
		for (const [path, content] of [
			['/compte', page.getByRole('main').getByRole('heading', { name: 'Mon compte' })],
			['/collection', page.getByRole('main').getByRole('link', { name: /Breitenberg/ }).locator('p')]
		] as const) {
			await page.goto(path);
			const banner = page.getByRole('link', { name: /Reprendre/ });
			await expect(banner).toBeVisible();
			await expect(async () => {
				const top = (await banner.boundingBox())!.y;
				const box = (await content.boundingBox())!;
				expect(box.y + box.height).toBeLessThanOrEqual(top);
			}).toPass({ timeout: 3000 });
		}
	});
});
