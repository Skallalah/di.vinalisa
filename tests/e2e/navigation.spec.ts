import { expect, test } from '@playwright/test';

test('les entrées de navigation sont toujours accessibles', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL(/\/actus$/);
	const nav = page.getByRole('navigation', { name: 'Navigation principale' });
	for (const [label, path] of [
		['Ressources', '/ressources'],
		['Régions', '/regions'],
		['Collection', '/collection'],
		['Mes actus', '/actus']
	]) {
		await nav.getByRole('link', { name: label }).click();
		await expect(page).toHaveURL(new RegExp(`${path}$`));
		await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
	}
});

test('le bouton + propose trois choix et se ferme avec Échap', async ({ page }) => {
	await page.goto('/actus');
	await page.getByRole('button', { name: 'Ajouter' }).click();
	const sheet = page.getByRole('dialog');
	await expect(sheet.getByRole('link', { name: 'Noter un vin' })).toBeVisible();
	await expect(sheet.getByRole('button', { name: /Rejoindre une soirée/ })).toBeDisabled();
	await expect(sheet.getByRole('button', { name: /Organiser une soirée/ })).toBeDisabled();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
});

test('le compte s’ouvre depuis les actus, montre les badges et permet d’en revenir', async ({ page }) => {
	await page.goto('/actus');
	await expect(page.getByText('Amis, soirées et lieux fictifs')).toBeVisible();
	await page.getByRole('link', { name: 'Mon compte' }).click();
	await expect(page).toHaveURL(/\/compte$/);
	await expect(page.getByRole('definition').filter({ hasText: '17' })).toBeVisible();
	await expect(page.getByRole('listitem').filter({ hasText: 'Trois régions' })).toContainText('Obtenu');
	await page.getByRole('link', { name: 'Retour aux actus' }).click();
	await expect(page).toHaveURL(/\/actus$/);
});

test('une actu ouvre la bouteille, l’ancienne adresse du profil mène au compte', async ({ page }) => {
	await page.goto('/actus');
	await page.getByRole('link', { name: /Cheverny/ }).first().click();
	await page.getByRole('link', { name: 'Voir la bouteille' }).click();
	await expect(page).toHaveURL(/\/collection\/cheverny$/);
	await page.goto('/profil');
	await expect(page).toHaveURL(/\/compte$/);
});
