import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';
import { choose } from './choices.ts';

async function openLastStep(page: Page, color = 'Vin rouge') {
	await page.goto('/deguster');
	await page.getByRole('button', { name: color }).click();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	await page.getByRole('button', { name: /^Fleurs/ }).click();
	await page.getByRole('button', { name: 'Rose', exact: true }).click();
	await page.getByRole('link', { name: 'Étape 5, Mon avis' }).click();
}
/** Toucher une région propose aussitôt ses appellations. */
async function pickRegion(page: Page, region: string, appellation?: string) {
	await page.getByRole('group', { name: 'Région' }).getByRole('button', { name: region, exact: true }).click();
	const sheet = page.getByRole('dialog', { name: 'L’appellation' });
	await expect(sheet).toBeVisible();
	if (appellation) await sheet.getByRole('button', { name: appellation, exact: true }).click();
	else await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
}
const save = (page: Page) => page.getByRole('button', { name: 'Enregistrer' });
const rate = (page: Page, value: number) => page.getByRole('radio', { name: `${value} sur 5` }).check({ force: true });
const storedNotes = (page: Page) =>
	page.evaluate(() => JSON.parse(localStorage.getItem('divinalisa.notebook.v1') ?? '[]') as { rating: number }[]);

test('un rouge noté de bout en bout devient une fiche complète', async ({ page }) => {
	await openLastStep(page);
	await rate(page, 4);
	await pickRegion(page, 'Loire', 'Chinon');
	await page.getByLabel('Domaine').fill('La Marinière');
	await choose(page, 'Cépage', 'Cabernet franc');
	await page.getByRole('group', { name: 'Millésime' }).getByRole('button', { name: '2022' }).click();
	await page.getByRole('button', { name: 'Moins de 10' }).click();
	await page.getByLabel('Commentaire').fill('Souple et franc.');
	await save(page).click();
	await expect(page).toHaveURL(/\/collection\/.+/);
	const main = page.getByRole('main');
	await expect(main.getByRole('heading', { level: 1, name: 'Chinon' })).toBeVisible();
	for (const text of ['Rose', 'Moins de 10', 'Très bon', 'Souple et franc.', 'La Marinière', 'Loire', '2022', 'Cabernet franc'])
		await expect(main.getByText(text).first()).toBeAttached();
	await expect(main.locator('[data-rating]')).toHaveText('4 sur 5');
	await page.goto('/compte');
	await expect(page.getByRole('link', { name: /18\s*bouteilles/ })).toBeVisible();
	await expect(page.getByRole('link', { name: /Reprendre ma fiche/ })).toHaveCount(0);
});

test('sans note, l’enregistrement explique ce qui manque et ne perd rien', async ({ page }) => {
	await openLastStep(page, 'Vin blanc');
	await page.getByLabel('Commentaire').fill('Très frais.');
	await save(page).click();
	await expect(page.getByRole('alert')).toContainText('Donne une note');
	await expect(page).toHaveURL(/\/deguster\/vin$/);
	await expect(page.getByLabel('Commentaire')).toHaveValue('Très frais.');
	await rate(page, 3);
	await save(page).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Vin blanc' })).toBeVisible();
	await expect(page.getByText('Tanins')).toHaveCount(0);
});

test('un double appui ne crée qu’une fiche', async ({ page }) => {
	await openLastStep(page);
	await rate(page, 5);
	await save(page).evaluate((button: HTMLButtonElement) => (button.click(), button.click()));
	await expect(page).toHaveURL(/\/collection\/.+/);
	expect(await storedNotes(page)).toHaveLength(1);
});

test('modifier une fiche la remplace', async ({ page }) => {
	await openLastStep(page);
	await rate(page, 2);
	await save(page).click();
	await page.getByRole('button', { name: 'Modifier' }).click();
	await expect(page).toHaveURL(/\/deguster\/vin$/);
	await rate(page, 5);
	await save(page).click();
	await expect(page.locator('[data-rating]')).toHaveText('5 sur 5');
	expect((await storedNotes(page)).map((note) => note.rating)).toEqual([5]);
});

test('modifier ne jette pas une autre fiche en cours sans prévenir', async ({ page }) => {
	await openLastStep(page);
	await rate(page, 2);
	await save(page).click();
	await expect(page).toHaveURL(/\/collection\/.+/);
	const url = page.url();
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await page.goto(url);
	await page.getByRole('button', { name: 'Modifier' }).click();
	await expect(page.getByRole('alert')).toContainText('Une autre fiche est en cours');
	await page.getByRole('button', { name: 'Remplacer la fiche en cours' }).click();
	await expect(page).toHaveURL(/\/deguster\/vin$/);
});

test('une photo est réduite puis montrée, un fichier illisible est refusé', async ({ page }) => {
	await openLastStep(page);
	await rate(page, 4);
	const input = page.getByLabel('Photo de la bouteille');
	await input.setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('rien') });
	await expect(page.getByRole('alert')).toContainText('Cette image ne s’ouvre pas');
	const png = await page.evaluate(() => {
		const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 2400 });
		canvas.getContext('2d')!.fillRect(0, 0, 1200, 2400);
		return canvas.toDataURL('image/png').split(',')[1];
	});
	await input.setInputFiles({ name: 'vin.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
	const preview = page.getByRole('img', { name: 'Ta bouteille' });
	await expect(preview).toBeVisible();
	expect(await preview.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([450, 900]);
	await save(page).click();
	await expect(page.getByRole('img', { name: 'Ta bouteille' })).toBeAttached();
});

test('la région choisie propose ses appellations, et changer de région retire celle d’avant', async ({ page }) => {
	await openLastStep(page);
	const field = page.getByRole('button', { name: 'Appellation', exact: true });
	const loire = page.getByRole('group', { name: 'Région' }).getByRole('button', { name: 'Loire', exact: true });
	await loire.click();
	const sheet = page.getByRole('dialog');
	await expect(sheet.getByRole('button', { name: 'Chinon' })).toBeVisible();
	await expect(sheet.getByRole('button', { name: 'Bandol' })).toHaveCount(0);
	await sheet.getByRole('button', { name: 'Chinon' }).click();
	await expect(field).toHaveText('Chinon');
	await expect(loire).toHaveAttribute('aria-pressed', 'true');
	await pickRegion(page, 'Provence');
	await expect(field).not.toContainText('Chinon');
	await choose(page, 'Appellation', 'Mon coin secret');
	await loire.click();
	await expect(field).toHaveText('Mon coin secret');
	await expect(page.getByText('Touche une région')).toHaveCount(0);
});

test('un monocépage suit la couleur du vin, sauf pour un champagne blanc', async ({ page }) => {
	await openLastStep(page, 'Vin blanc');
	const sheet = page.getByRole('dialog', { name: 'Le cépage' });
	const field = page.getByRole('button', { name: 'Cépage', exact: true });
	await pickRegion(page, 'Bourgogne', 'Chablis');
	await field.click();
	await expect(sheet.getByRole('button', { name: 'Chardonnay' })).toBeVisible();
	await expect(sheet.getByRole('button', { name: 'Pinot noir' })).toHaveCount(0);
	await page.keyboard.press('Escape');
	await pickRegion(page, 'Champagne', 'Champagne');
	await field.click();
	await sheet.getByRole('button', { name: 'Pinot noir' }).click();
	await expect(field).toHaveText('Pinot noir');
});

test('le millésime et le prix se retirent en les touchant de nouveau', async ({ page }) => {
	await openLastStep(page);
	const year = page.getByRole('group', { name: 'Millésime' }).getByRole('button', { name: '2021' });
	const price = page.getByRole('button', { name: 'Plus de 50' });
	for (const button of [year, price]) {
		await button.click();
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await page.waitForTimeout(700);
		await button.click();
		await expect(button).toHaveAttribute('aria-pressed', 'false');
	}
	await page.waitForTimeout(500);
	await expect(year).toHaveAttribute('aria-pressed', 'false');
});

test('un assemblage garde plusieurs cépages, un monocépage un seul', async ({ page }) => {
	await openLastStep(page);
	await page.getByRole('radio', { name: 'Assemblage' }).click();
	await choose(page, 'Cépages', 'Merlot', 'Cabernet franc', 'Cépage rare');
	const grapes = page.getByRole('button', { name: 'Cépages', exact: true });
	for (const name of ['Merlot', 'Cabernet franc', 'Cépage rare']) await expect(grapes).toContainText(name);
	await page.reload();
	await expect(page.getByRole('radio', { name: 'Assemblage' })).toBeChecked();
	await page.getByRole('radio', { name: 'Monocépage' }).click();
	await expect(page.getByRole('button', { name: 'Cépage', exact: true })).toHaveText('Merlot');
});
