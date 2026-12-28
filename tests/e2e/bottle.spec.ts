import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

/** Ouvre la collection sur une région. */
async function openRegion(page: Page, region: string) {
	await page.goto('/collection');
	await showGroup(page, region);
}
async function showGroup(page: Page, name: string) {
	const heading = page.locator('[aria-hidden=false]').getByRole('heading', { level: 2, name });
	const next = page.getByRole('button', { name: 'Groupe suivant' });
	for (let tries = 0; tries < 14 && !(await heading.count()); tries++) {
		const before = await page.getByRole('status').innerText();
		await next.click();
		await expect(page.getByRole('status')).not.toHaveText(before);
	}
	await expect(heading).toBeVisible();
}
/** Les rangées de la collection : rouges, blancs, effervescents. */
const shelf = (page: Page) => page.getByRole('list', { name: /^Mes bouteilles, / });

test('la carte, le compte et l’étagère suivent la région choisie', async ({ page }) => {
	await page.goto('/collection');
	await expect(page.getByText('17 bouteilles')).toBeVisible();
	await expect(shelf(page).getByRole('link')).toHaveCount(2);
	await showGroup(page, 'Loire');
	await expect(page.locator('[data-map-selection]')).toHaveAttribute('data-map-selection', 'Loire');
	await expect(page.getByRole('status')).toHaveText('Loire, 3 blancs et 2 effervescents');
	await expect(shelf(page).getByRole('link')).toHaveCount(5);
	await expect(page.getByRole('main').getByRole('heading', { name: /^(Rouges|Blancs|Effervescents)$/ })).toHaveText(['Rouges', 'Blancs', 'Effervescents']);
	await expect(page.getByText('Pas de bouteille')).toHaveCount(1);
});

test('un glissement du doigt change de région', async ({ page }) => {
	await page.goto('/collection');
	await page.locator('[data-group-names]').evaluate((names) => names.scrollBy({ left: names.clientWidth }));
	await expect(page.getByRole('status')).toHaveText(/^Bourgogne/);
});

test('un assemblage est rangé sous chacun de ses cépages', async ({ page }) => {
	await page.goto('/collection');
	await page.getByRole('button', { name: 'Cépages' }).click();
	await showGroup(page, 'Grenache');
	await expect(shelf(page).getByRole('link', { name: 'Rasteau' })).toBeAttached();
	await showGroup(page, 'Syrah');
	await expect(shelf(page).getByRole('link', { name: 'Rasteau' })).toBeAttached();
	await expect(page.getByText('17 bouteilles')).toBeVisible();
});

test('un vin sans photo est mis en scène sans fausse bouteille', async ({ page }) => {
	await page.addInitScript(() => {
		const note = {
			id: 'n1', color: 'red', robe: { hue: 'grenat', intensity: 3, clarity: 4, viscosity: 3 }, aromas: [], rating: 4,
			startedAt: '2026-03-02T19:00:00.000Z', savedAt: '2026-03-02T20:00:00.000Z',
			palate: { body: 3, tannins: 3, alcohol: 3, acidity: 3, sugar: 2, length: 3 },
			identity: { region: 'Loire', appellation: 'Chinon', estate: '', grape: '', vintage: '', price: '', photo: '', comment: '' }
		};
		localStorage.setItem('divinalisa.notebook.v1', JSON.stringify([note]));
	});
	await page.goto('/regions/loire');
	const bottle = page.getByRole('list', { name: 'Mes bouteilles sur la carte' }).locator('[href$="/collection/n1"]');
	await expect(bottle.locator('.plate')).toHaveText('Chinon');
	await expect(bottle.locator('img')).toHaveCount(0);
	await bottle.click();
	await expect(page).toHaveURL(/\/collection\/n1$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Chinon' })).toBeVisible();
	await expect(page.locator('main img')).toHaveCount(0);
});

test('toucher une bouteille ouvre sa fiche, et le retour ramène à la collection', async ({ page }) => {
	await openRegion(page, 'Jura');
	await page.getByRole('link', { name: 'Arbois' }).click();
	await expect(page).toHaveURL(/\/collection\/arbois$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Arbois' })).toBeVisible();
	await expect(page.getByRole('img', { name: /Bouteille Arbois/ })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('list', { name: 'Mes bouteilles, blancs' })).toBeVisible();
});

test('la transition entre bouteilles ne retarde pas les touches', async ({ page }) => {
	await openRegion(page, 'Jura');
	await page.getByRole('link', { name: 'Arbois' }).click();
	await page.getByRole('link', { name: 'Retour à la collection' }).click({ force: true });
	await expect(page).toHaveURL(/\/collection$/);
});

test('on retrouve la collection sur la bouteille quittée', async ({ page }) => {
	await openRegion(page, 'Provence');
	await page.getByRole('link', { name: 'Bandol' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Bandol' })).toBeVisible();
	await page.getByRole('link', { name: 'Retour à la collection' }).click();
	await expect(page.getByRole('img', { name: /Bouteille Bandol/ })).toBeInViewport({ ratio: 0.9 });
	await expect(page.getByRole('status')).toHaveText(/^Provence/);
});

test('la fiche révèle toutes les informations au scroll', async ({ page }) => {
	await page.goto('/collection/arbois');
	const facts = page.getByRole('definition');
	await expect(facts).toHaveCount(7);
	const text = (await facts.allInnerTexts()).join('|').replace(/\s/g, ' ');
	for (const value of ['Jura', 'Chardonnay', '2024', 'Fumey Chatelain', 'Marin Fumey', '19,20 €'])
		expect(text).toContain(value);
	await page.evaluate(() => {
		const scene = document.querySelector('.scene')!;
		scrollTo(0, scene.getBoundingClientRect().bottom + scrollY - innerHeight);
	});
	await expect
		.poll(() => facts.evaluateAll((all) => all.map((fact) => getComputedStyle(fact.parentElement!).opacity)))
		.toEqual(Array(7).fill('1'));
});

test('une fiche se rouvre directement, un vin inconnu renvoie vers la collection', async ({ page }) => {
	await page.goto('/collection/bandol');
	await page.reload();
	await expect(page.getByRole('heading', { level: 1, name: 'Bandol' })).toBeVisible();
	await page.goto('/collection/inconnu');
	await expect(page.getByRole('heading', { name: 'Bouteille introuvable' })).toBeVisible();
	await page.getByRole('link', { name: 'Voir ma collection' }).click();
	await expect(page).toHaveURL(/\/collection$/);
});

test.describe('animations réduites', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });
	test('tout est lisible sans mouvement', async ({ page }) => {
		await page.goto('/collection/arbois');
		const facts = page.getByRole('definition');
		await expect(facts).toHaveCount(7);
		expect(await facts.evaluateAll((all) => all.map((fact) => getComputedStyle(fact.parentElement!).opacity))).toEqual(Array(7).fill('1'));
		expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
	});
});
