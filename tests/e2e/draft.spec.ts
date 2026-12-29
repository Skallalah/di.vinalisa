import { expect } from '@playwright/test';
import { test } from './app.ts';

test('on consulte une ressource puis on reprend au même endroit', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('radio', { name: 'Tuilé' }).check({ force: true });
	const bubble = page.getByRole('button', { name: 'À reprendre' });
	await expect(bubble).toBeHidden();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	await expect(page).toHaveURL(/aromes$/);
	await page.getByRole('link', { name: 'Ressources' }).click();
	await expect(page).toHaveURL(/\/ressources$/);
	await page.reload();
	// Un rond discret ; on le touche, il dit ce qu'il y a à reprendre, et une touche ailleurs le referme.
	const resume = page.getByRole('link', { name: 'Reprendre ma fiche de vin rouge' });
	await expect(resume).toBeHidden();
	await bubble.click();
	await expect(resume).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(resume).toBeHidden();
	await bubble.click();
	await resume.click();
	await expect(page).toHaveURL(/\/deguster\/aromes$/);
	await expect(bubble).toBeHidden();
	await page.getByRole('link', { name: 'Étape 1, La robe' }).click();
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
	// Sans animation : pendant son arrivée, le rond est encore plus bas que sa place.
	test.use({ viewport: { width: 375, height: 667 }, contextOptions: { reducedMotion: 'reduce' } });
	test('le rond de reprise ne cache rien d’utile', async ({ page }) => {
		await page.goto('/deguster');
		await page.getByRole('button', { name: 'Vin rouge' }).click();
		await expect(page).toHaveURL(/robe$/);
		for (const [path, content] of [
			['/compte', page.getByRole('main').getByRole('heading', { name: 'Mon compte' })],
			['/collection', page.getByRole('main').getByRole('heading', { name: 'Alsace' })]
		] as const) {
			await page.goto(path);
			const banner = page.getByRole('button', { name: 'À reprendre' });
			await expect(banner).toBeVisible();
			await expect(async () => {
				const top = (await banner.boundingBox())!.y;
				const box = (await content.boundingBox())!;
				expect(box.y + box.height).toBeLessThanOrEqual(top);
			}).toPass({ timeout: 3000 });
		}
	});
});
