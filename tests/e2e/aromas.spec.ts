import { expect } from '@playwright/test';
import { test } from './app.ts';

test('on choisit et retire des arômes, le choix est conservé', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	await expect(page).toHaveURL(/\/deguster\/aromes$/);
	const violet = page.getByRole('button', { name: 'Violette' });
	const spices = page.getByRole('button', { name: 'Épices' });
	await violet.click();
	await spices.click();
	await expect(violet).toHaveAttribute('aria-pressed', 'true');
	await violet.click();
	await expect(violet).toHaveAttribute('aria-pressed', 'false');
	await page.reload();
	await expect(spices).toHaveAttribute('aria-pressed', 'true');
	await expect(violet).toHaveAttribute('aria-pressed', 'false');
	await page.getByRole('link', { name: 'Le vin', exact: true }).click();
	await expect(page).toHaveURL(/\/deguster\/vin$/);
});

test('les quinze arômes sont rangés en quatre familles', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	for (const [family, count] of [['Fruits', 5], ['Fleurs', 3], ['Minéraux', 3], ['Autres', 5]] as const)
		await expect(page.getByRole('group', { name: family }).getByRole('button')).toHaveCount(count);
});

test('on écrit un arôme qui n’est pas proposé, puis on le retire', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	await page.getByRole('button', { name: 'Écrire' }).click();
	await page.getByLabel('Ton arôme').fill('truffe');
	await page.getByRole('dialog').getByRole('button', { name: 'Ajouter' }).click();
	const truffle = page.getByRole('button', { name: 'Truffe' });
	await expect(truffle).toHaveAttribute('aria-pressed', 'true');
	await page.reload();
	await expect(truffle).toBeVisible();
	await truffle.click();
	await expect(truffle).toHaveCount(0);
});

test('chaque arôme a son image', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	const images = page.getByRole('main').locator('button img');
	await expect(images).toHaveCount(15);
	await expect.poll(() => images.evaluateAll((all) => all.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
});
