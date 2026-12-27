import { expect, test } from '@playwright/test';

const map = '[data-map-selection]';

test('un premier appui choisit la région, un second ouvre sa fiche, le retour la retrouve', async ({ page }) => {
	await page.goto('/regions');
	await expect(page.getByRole('heading', { name: '8 sur 12' })).toBeVisible();
	const alsace = page.getByRole('button', { name: 'Alsace' });
	await alsace.click();
	await expect(page).toHaveURL(/\/regions$/);
	await expect(page.getByRole('heading', { level: 2, name: 'Alsace' })).toBeVisible();
	await expect(page.locator(map)).toHaveAttribute('data-map-selection', 'Alsace');
	await alsace.click();
	await expect(page).toHaveURL(/\/regions\/alsace$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Alsace' })).toBeVisible();
	await page.getByRole('link', { name: 'Retour à la carte' }).click();
	await expect(page.getByRole('heading', { level: 2, name: 'Alsace' })).toBeVisible();
});

test('toucher la carte choisit, la faire glisser la déplace sans rien choisir', async ({ page }) => {
	await page.goto('/regions');
	const svg = page.locator(`${map} svg`);
	const region = page.locator(`${map} .region`).nth(3);
	const box = (await region.boundingBox())!;
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	const before = await svg.evaluate((node) => node.style.transform);
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + 40, y + 30, { steps: 5 });
	await page.mouse.up();
	expect(await svg.evaluate((node) => node.style.transform)).not.toBe(before);
	await expect(page.locator(map)).toHaveAttribute('data-map-selection', '');
	await page.locator(`${map} .touch`).nth(3).dispatchEvent('click');
	await expect(page.locator(map)).not.toHaveAttribute('data-map-selection', '');
});

test('une région sans contenu l’annonce et ne s’ouvre pas', async ({ page }) => {
	await page.goto('/regions');
	const corse = page.getByRole('button', { name: 'Corse' });
	await corse.click();
	await expect(page.getByText('Cette fiche est à venir.')).toBeVisible();
	await expect(page.getByRole('link', { name: /Explorer/ })).toHaveCount(0);
	await corse.click();
	await expect(page).toHaveURL(/\/regions$/);
});

test('une fiche montre chiffres, appellations, cépages et mes bouteilles', async ({ page }) => {
	await page.goto('/regions/alsace');
	await expect(page.getByRole('list', { name: 'Part de chaque cépage' }).getByRole('listitem')).toHaveCount(7);
	await expect(page.getByRole('list', { name: 'Part de chaque cépage' })).toContainText('Riesling');
	await expect(page.getByRole('list', { name: 'Mes bouteilles de la région' }).getByRole('link')).toHaveCount(2);
	await page.getByRole('navigation', { name: 'Chapitres' }).getByRole('link', { name: 'Cépages' }).click();
	await expect(page.getByRole('heading', { name: 'Les cépages' })).toBeInViewport();
	await expect(page.getByRole('link', { name: 'Cépages' })).toHaveAttribute('aria-current', 'true');
});
