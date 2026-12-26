import { expect, test } from '@playwright/test';

test('les entrées de navigation sont toujours accessibles', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL(/\/profil$/);
	const nav = page.getByRole('navigation', { name: 'Navigation principale' });
	for (const [label, path] of [
		['Ressources', '/ressources'],
		['Régions', '/regions'],
		['Collection', '/collection'],
		['Profil', '/profil']
	]) {
		await nav.getByRole('link', { name: label }).click();
		await expect(page).toHaveURL(new RegExp(`${path}$`));
		await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
	}
});

test('le bouton + propose trois choix et se ferme avec Échap', async ({ page }) => {
	await page.goto('/profil');
	await page.getByRole('button', { name: 'Ajouter' }).click();
	const sheet = page.getByRole('dialog');
	await expect(sheet.getByRole('link', { name: 'Noter un vin' })).toBeVisible();
	await expect(sheet.getByRole('button', { name: /Rejoindre une soirée/ })).toBeDisabled();
	await expect(sheet.getByRole('button', { name: /Organiser une soirée/ })).toBeDisabled();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
});
