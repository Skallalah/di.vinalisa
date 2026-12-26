import { expect, test, type Page } from '@playwright/test';

async function openLastStep(page: Page, color = 'Vin rouge') {
	await page.goto('/deguster');
	await page.getByRole('button', { name: color }).click();
	await page.getByRole('link', { name: 'Étape 3, Les arômes' }).click();
	await page.getByRole('button', { name: 'Violette' }).click();
	await page.getByRole('link', { name: 'Le vin', exact: true }).click();
}
const save = (page: Page) => page.getByRole('button', { name: 'Enregistrer' });
const rate = (page: Page, value: number) => page.getByRole('radio', { name: `${value} sur 5` }).check({ force: true });
const storedNotes = (page: Page) =>
	page.evaluate(() => JSON.parse(localStorage.getItem('divinalisa.notebook.v1') ?? '[]') as { rating: number }[]);

test('un rouge noté de bout en bout devient une fiche complète', async ({ page }) => {
	await openLastStep(page);
	await rate(page, 4);
	await page.getByLabel('Région').selectOption('Loire');
	await page.getByLabel('Appellation').fill('Chinon');
	await page.getByLabel('Domaine').fill('La Marinière');
	await page.getByLabel('Cépage').fill('Cabernet franc');
	await page.getByLabel('Millésime').fill('2022');
	await page.getByLabel('Prix').fill('8,90');
	await page.getByLabel('Commentaire').fill('Souple et franc.');
	await save(page).click();
	await expect(page).toHaveURL(/\/collection\/.+/);
	const main = page.getByRole('main');
	await expect(main.getByRole('heading', { level: 1, name: 'Chinon' })).toBeVisible();
	for (const text of ['Violette', 'Souple et franc.', 'La Marinière', 'Loire', '2022', 'Cabernet franc'])
		await expect(main.getByText(text).first()).toBeAttached();
	await expect(main.locator('[data-rating]')).toHaveText('4 sur 5');
	await page.goto('/compte');
	await expect(page.getByRole('link', { name: /Chinon/ })).toContainText('4 sur 5');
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
