import { expect, test } from '@playwright/test';

test('on choisit et retire des arômes, le choix est conservé', async ({ page }) => {
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin rouge' }).click();
	await page.getByRole('link', { name: 'Étape 3, Les arômes' }).click();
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
	await page.getByRole('link', { name: 'Étape 3, Les arômes' }).click();
	for (const [family, count] of [['Fruits', 5], ['Fleurs', 3], ['Minéraux', 3], ['Autres', 4]] as const)
		await expect(page.getByRole('group', { name: family }).getByRole('button')).toHaveCount(count);
});
