import { expect } from '@playwright/test';
import { test } from './app.ts';

test('chaque fiche s’ouvre depuis sa rubrique, sans source, ni citation, ni fiche suivante', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', ({ message }) => errors.push(message));
	for (const [title, count] of [['Apprendre', 7], ['Déguster', 4], ['Boire', 4], ['Fun Facts', 3]] as const) {
		await page.goto('/ressources');
		await page.getByRole('navigation', { name: 'Rubriques' }).getByRole('link', { name: title }).click();
		await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
		const links = page.getByRole('main').getByRole('list').getByRole('link');
		await expect(links).toHaveCount(count);
		for (const href of await links.evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).pathname))) {
			await page.goto(href.replace('/di.vinalisa', ''));
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			await expect(page.getByText(/^Source|Fiche suivante|Tu as tout lu/)).toHaveCount(0);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), href).toBeLessThanOrEqual(0);
		}
	}
	expect(errors).toEqual([]);
});

test('Apprendre se lit en trois parties et mène au PDF des publications', async ({ page, request, baseURL }) => {
	await page.goto('/ressources/rubrique/apprendre');
	await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(['Définir un vin', 'Produire un vin', 'Découvrir le vignoble français']);
	const href = await page.getByRole('link', { name: /publications/ }).getAttribute('href');
	const file = await request.get(new URL(href!, baseURL).href);
	expect(file.headers()['content-type']).toContain('pdf');
});

test('les six rubriques tiennent sur un seul écran', async ({ page }) => {
	await page.goto('/ressources');
	const gazette = (await page.getByRole('link', { name: /^La Gazette/ }).boundingBox())!;
	const bar = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!;
	expect(gazette.y + gazette.height).toBeLessThanOrEqual(bar.y);
});

test('toucher une région approche la carte du cépage et donne sa part, ses sols et ses arômes', async ({ page }) => {
	await page.goto('/ressources/cepages');
	await page.getByRole('link', { name: 'Chardonnay' }).click();
	const map = page.getByRole('group', { name: 'Où pousse le Chardonnay' });
	const shape = map.locator('svg').first();
	const before = (await shape.boundingBox())!.width;
	await map.getByRole('button', { name: /^Champagne/ }).click();
	await expect.poll(async () => (await shape.boundingBox())!.width).toBeGreaterThan(before * 1.05);
	const region = page.getByRole('region', { name: 'Le Chardonnay, Champagne' });
	await expect(region).toContainText('30 %');
	await expect(region).toContainText('Crayeux');
	await expect(page.getByRole('list', { name: 'Arômes, Champagne' })).toContainText('Citron');
	await expect(page.getByRole('list', { name: 'Arômes, Champagne' })).not.toContainText('Ananas');
	await map.getByRole('button', { name: 'Toute la France' }).click();
	await expect(region).toHaveCount(0);
	await expect(page.getByRole('list', { name: 'Arômes, climat chaud' })).toContainText('Ananas');
});

test('un cépage sans portrait garde ses titres et l’absence de données', async ({ page }) => {
	await page.goto('/ressources/cepages');
	await page.getByRole('button', { name: 'Raisins blancs' }).click();
	await page.getByRole('link', { name: 'Riesling' }).click();
	await expect(page.getByRole('heading', { name: 'Les arômes' })).toBeVisible();
	await expect(page.getByText('Pas de donnée à date')).toHaveCount(2);
	await page.getByRole('button', { name: /^Alsace/ }).click();
	await expect(page.getByRole('region', { name: 'Le Riesling, Alsace' })).toContainText('21 %');
});

test('les fiches de dégustation se lisent d’un trait, sans rien à manipuler', async ({ page }) => {
	for (const [sheet, texts] of [
		['observer-la-robe', ['Limpidité', 'Larmes', 'Pourpre', 'Tuilé', 'Argenté', 'Ambré', '8 à 15 ans']],
		['sentir-les-aromes', ['Fruits', 'Fleurs', 'Minéraux', 'Silex', 'Vanille']],
		['gouter-le-vin', ['Corps', 'Alcool', 'Acidité', 'secondes']]
	] as const) {
		await page.goto(`/ressources/${sheet}`);
		for (const text of texts) await expect(page.getByRole('main').getByText(text).first(), text).toBeAttached();
		await expect(page.getByRole('main').getByRole('button')).toHaveCount(0);
		await expect(page.getByRole('main').getByRole('slider')).toHaveCount(0);
		await expect(page.locator('canvas')).toHaveCount(0);
	}
});

test('la vinification se lit comme l’infographie, dans les trois couleurs, sans verre', async ({ page }) => {
	await page.goto('/ressources/vinification');
	const steps = page.getByRole('list', { name: 'Étapes' });
	await expect(steps.getByRole('heading', { name: 'Foulage' })).toBeVisible();
	await expect(steps.getByRole('heading', { name: 'Mise en bouteille' })).toBeAttached();
	await page.getByRole('button', { name: 'Blanc' }).click();
	await expect(steps.getByRole('heading', { name: 'Pressurage rapide' })).toBeVisible();
	await expect(steps.getByRole('heading', { name: 'Foulage' })).toHaveCount(0);
	await expect(page.locator('main canvas')).toHaveCount(0);
});

test('le bandeau de la Gazette est noir, sans photo, avec son logo au milieu', async ({ page }) => {
	await page.goto('/ressources');
	const band = page.getByRole('link', { name: /^La Gazette/ });
	await expect(band).toHaveCSS('background-color', 'rgb(0, 0, 0)');
	await expect(band.locator('img')).toHaveCount(0);
	const [frame, logo] = [(await band.boundingBox())!, (await band.locator('.logo').boundingBox())!];
	expect(Math.abs(frame.x + frame.width / 2 - (logo.x + logo.width / 2))).toBeLessThan(2);
});

test('le quiz se joue jusqu’au score, une seule réponse par question', async ({ page }) => {
	await page.goto('/ressources/quiz');
	for (let i = 1; i <= 5; i++) {
		await expect(page.getByText(`Question ${i} sur 5`)).toBeVisible();
		const options = page.getByRole('listitem').getByRole('button');
		await expect(options).toHaveCount(4);
		await options.first().click();
		await options.last().click({ force: true });
		await expect(page.locator('.wrong')).toHaveCount(await page.getByText('Bien vu').count() ? 0 : 1);
		await page.getByRole('button', { name: i === 5 ? 'Voir mon score' : 'Suivante' }).click();
	}
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^[0-5]\s*sur 5$/);
	await page.getByRole('button', { name: 'Rejouer' }).click();
	await expect(page.getByText('Question 1 sur 5')).toBeVisible();
});

test('un carnet se feuillette, et se rouvre à la même page', async ({ page }) => {
	await page.goto('/ressources/gazette');
	await page.getByRole('link', { name: /numéro 3, Décembre 2026/ }).click();
	const pages = page.getByRole('list', { name: 'Pages' }).getByRole('button');
	await expect(pages).toHaveCount(9);
	await pages.nth(1).click();
	await expect(page.getByText('7 convives')).toBeInViewport({ ratio: 0.9 });
	await pages.nth(3).click();
	await expect(pages.nth(3)).toHaveAttribute('aria-current', 'page');
	await expect(page.getByRole('heading', { level: 3, name: 'Arbois' })).toBeInViewport({ ratio: 0.9 });
	await expect(page.getByRole('img', { name: 'Coup de cœur de la soirée' }).first()).toBeInViewport();
	await page.getByRole('link', { name: 'Voir la fiche de Arbois' }).click();
	await expect(page).toHaveURL(/\/collection\/arbois$/);
	await page.goBack();
	await expect(pages.nth(3)).toHaveAttribute('aria-current', 'page');
});

test('aucune page d’un carnet ne déborde ni ne coupe son texte', async ({ page }) => {
	for (const number of [1, 2, 3]) {
		await page.goto(`/ressources/gazette/${number}`);
		await expect(page.getByRole('list', { name: 'Pages' })).toBeVisible();
		const cut = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>('.pager > section')].flatMap((section, index) => {
				const frame = section.getBoundingClientRect();
				return [...section.querySelectorAll<HTMLElement>('h2, h3, dd, .price, .words a, .evening li, .regions > p, nav a')]
					.filter((node) => !node.closest('.shop'))
					.filter((node) => {
						const box = node.getBoundingClientRect();
						return box.right > frame.right + 1 || box.left < frame.left - 1 || box.bottom > frame.bottom || box.top < frame.top;
					})
					.map((node) => `${index}: ${node.textContent}`);
			})
		);
		expect(cut).toEqual([]);
	}
});

test('la bouteille du quiz se tient au centre de l’écran', async ({ page }) => {
	await page.goto('/ressources/quiz');
	const image = page.locator('[data-bottle] img').first();
	await image.evaluate((node: HTMLImageElement) => node.decode());
	await page.waitForTimeout(900);
	const box = (await image.boundingBox())!;
	expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(4);
});
