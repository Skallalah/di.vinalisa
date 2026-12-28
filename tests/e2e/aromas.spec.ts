import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';

async function openAromas(page: Page, wine = 'Vin rouge') {
	await page.goto('/deguster');
	await page.getByRole('button', { name: wine }).click();
	await page.getByRole('link', { name: 'Étape 4, Les arômes' }).click();
	await expect(page).toHaveURL(/\/deguster\/aromes$/);
}
const family = (page: Page, name: string) => page.getByRole('main').getByRole('button', { name: new RegExp(`^${name}`) });
const tile = (page: Page, name: string) => page.getByRole('group').getByRole('button', { name, exact: true });

test('seuls les titres apparaissent, toucher une catégorie montre ses arômes', async ({ page }) => {
	await openAromas(page);
	const tiles = page.getByRole('main').locator('button[aria-pressed]');
	await expect(family(page, 'Fruits')).toHaveAttribute('aria-expanded', 'false');
	await expect(tiles).toHaveCount(0);
	await family(page, 'Fruits').click();
	await expect(tiles).toHaveCount(14);
	await expect(tiles.first()).toHaveText('Cerise');
	await family(page, 'Animal').click();
	await expect(tiles.first()).toHaveText('Cuir');
	await expect(family(page, 'Fruits')).toHaveAttribute('aria-expanded', 'false');
	await family(page, 'Animal').click();
	await expect(tiles).toHaveCount(0);
});

test('refermer une catégorie plus haut ne fait pas filer celle qu’on touche', async ({ page }) => {
	await openAromas(page, 'Vin blanc');
	await family(page, 'Fruits').click();
	// Le temps qu'elle finisse de se déplier : sinon tout bouge pendant la mesure.
	const tiles = page.getByRole('group', { name: 'Fruits' });
	await expect(tile(page, 'Agrumes confits')).toBeVisible();
	await tiles.evaluate((group) => Promise.all(group.getAnimations({ subtree: true }).map((animation) => animation.finished)));
	const title = family(page, 'Minéral');
	await title.evaluate((button) => scrollBy({ top: button.getBoundingClientRect().top - 160, behavior: 'instant' }));
	const before = (await title.boundingBox())!.y;
	await title.click();
	await expect(tile(page, 'Citron')).toHaveCount(0);
	// Sur un grand écran, la page refermée tient presque entière : revenue à son début, elle ne peut pas suivre plus loin.
	await expect.poll(async () => (await page.evaluate(() => scrollY)) === 0 || Math.abs((await title.boundingBox())!.y - before) < 3).toBe(true);
	await expect(title).toBeInViewport({ ratio: 1 });
});

test('les blancs et les rouges ont leurs propres catégories', async ({ page }) => {
	await openAromas(page, 'Vin blanc');
	await expect(family(page, 'Animal')).toHaveCount(0);
	await family(page, 'Fruits').click();
	await expect(tile(page, 'Citron')).toBeVisible();
	await expect(tile(page, 'Cerise')).toHaveCount(0);
	await family(page, 'Fleurs').click();
	await expect(tile(page, 'Acacia')).toBeVisible();
	await expect(tile(page, 'Pivoine')).toHaveCount(0);
});

test('on choisit et retire des arômes, le choix est conservé', async ({ page }) => {
	await openAromas(page);
	await family(page, 'Fleurs').click();
	await tile(page, 'Violette').click();
	await tile(page, 'Rose').click();
	await expect(tile(page, 'Violette')).toHaveAttribute('aria-pressed', 'true');
	await tile(page, 'Violette').click();
	await expect(tile(page, 'Violette')).toHaveAttribute('aria-pressed', 'false');
	await page.reload();
	// Refermée, la catégorie rappelle ce qu'on y a choisi.
	await expect(family(page, 'Fleurs')).toHaveAccessibleName(/Rose/);
	await expect(family(page, 'Fleurs')).not.toHaveAccessibleName(/Violette/);
	await page.getByRole('link', { name: 'Étape 5, Mon avis' }).click();
	await expect(page).toHaveURL(/\/deguster\/vin$/);
});

test('on écrit un arôme qui n’est pas proposé, puis on le retire', async ({ page }) => {
	await openAromas(page);
	await page.getByRole('button', { name: 'Un autre arôme' }).click();
	await page.getByLabel('Ton arôme').fill('goudron');
	await page.getByRole('dialog').getByRole('button', { name: 'Ajouter' }).click();
	const tar = page.getByRole('button', { name: 'Goudron' });
	await expect(tar).toHaveAttribute('aria-pressed', 'true');
	await page.reload();
	await expect(tar).toBeVisible();
	await tar.click();
	await expect(tar).toHaveCount(0);
});

test('un arôme d’une ancienne fiche reste visible et se retire', async ({ page }) => {
	await openAromas(page);
	await page.evaluate(() => {
		const key = 'divinalisa.tasting-note-draft.v1';
		localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), aromas: ['fruits-rouges'] }));
	});
	await page.reload();
	const old = page.getByRole('main').locator('button[aria-pressed]');
	await expect(old).toHaveText(['Fruits rouges']);
	await old.click();
	await expect(old).toHaveCount(0);
});

test('tous les dessins ont la même taille', async ({ page }) => {
	await openAromas(page);
	for (const name of ['Fruits', 'Végétal', 'Épices et bois']) {
		await family(page, name).click();
		await expect(page.getByRole('group', { name }).locator('[data-aroma]').first()).toBeVisible();
		const sizes = await page.getByRole('group', { name }).locator('[data-aroma]').evaluateAll((icons) =>
			icons.map((icon) => {
				const { width, height } = icon.querySelector('.line')!.getBoundingClientRect();
				return [icon.getBoundingClientRect().width, Math.max(width, height) / icon.getBoundingClientRect().width];
			})
		);
		for (const [frame, share] of sizes) {
			expect(frame).toBeCloseTo(58, 0);
			expect(share).toBeGreaterThan(0.9);
			expect(share).toBeLessThan(1.12);
		}
	}
});
