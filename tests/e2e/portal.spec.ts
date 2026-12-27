import { expect } from '@playwright/test';
import { test } from './app.ts';

test.use({ isNewcomer: true });
const password = 'grenache-2026';

test('on arrive sur le portail, on crée son compte, on ajoute un ami, et on revient avec son mot de passe', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL(/\/bienvenue$/);
	await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Créer mon compte' }).click();
	await expect(page.getByRole('alert')).toHaveText('Choisis un nom d’utilisateur.');
	await page.getByLabel('Nom d’utilisateur').fill('Léa du Vin');
	await page.getByLabel('Mot de passe', { exact: true }).fill(password);
	await page.getByRole('button', { name: 'Créer mon compte' }).click();

	await expect(page).toHaveURL(/\/bienvenue\/amis$/);
	await page.getByRole('searchbox', { name: 'Chercher une personne' }).fill('hugo');
	await expect(page.getByRole('list', { name: 'Personnes' }).getByRole('listitem')).toHaveCount(1);
	await page.getByRole('button', { name: 'Ajouter Hugo T.' }).click();
	await expect(page.getByRole('button', { name: 'Retirer Hugo T. de mes amis' })).toBeVisible();
	await page.getByRole('link', { name: 'Voir les actus' }).click();
	await expect(page).toHaveURL(/\/actus$/);

	const kept = await page.evaluate(() => JSON.stringify({ ...localStorage }));
	expect(kept).not.toContain(password);
	await page.goto('/compte');
	await expect(page.getByText('@lea.du.vin').first()).toBeVisible();
	await page.getByRole('button', { name: 'Modifier mes infos' }).click();
	await page.getByRole('button', { name: 'Me déconnecter' }).click();

	await expect(page).toHaveURL(/\/bienvenue$/);
	await page.goto('/collection');
	await expect(page).toHaveURL(/\/bienvenue/);
	await page.getByLabel('Nom d’utilisateur').fill('lea.du.vin');
	await page.getByLabel('Mot de passe', { exact: true }).fill('mauvais-mot');
	await page.getByRole('button', { name: 'Me connecter' }).click();
	await expect(page.getByRole('alert')).toContainText('ne correspondent pas');
	await page.getByLabel('Mot de passe', { exact: true }).fill(password);
	await page.getByRole('button', { name: 'Me connecter' }).click();
	await expect(page).toHaveURL(/\/collection$/);
});

test('on peut entrer sans compte, et le portail ne revient plus', async ({ page }) => {
	await page.goto('/ressources');
	await page.getByRole('button', { name: 'Entrer sans compte' }).click();
	await expect(page).toHaveURL(/\/ressources$/);
	await page.reload();
	await expect(page.getByRole('heading', { level: 1, name: 'Les ressources' })).toBeVisible();
});

test('le portail tient dans l’écran, et on invite depuis Facebook et Instagram', async ({ page }) => {
	await page.goto('/bienvenue');
	await expect(page.getByRole('button', { name: 'Créer mon compte' })).toBeInViewport({ ratio: 1 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	await page.goto('/bienvenue/amis');
	const facebook = page.getByRole('link', { name: 'Inviter sur Facebook' });
	expect(new URL((await facebook.getAttribute('href'))!).searchParams.get('u')).toMatch(/\/di\.vinalisa\/$/);
	await expect(page.getByRole('button', { name: 'Inviter sur Instagram' })).toBeVisible();
});
