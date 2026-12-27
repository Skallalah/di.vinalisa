import { expect } from '@playwright/test';
import { test } from './app.ts';

test('chaque rubrique se lit de sa première fiche à la dernière', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', ({ message }) => errors.push(message));
	for (const [title, first, count] of [['Apprendre', 'Cépage', 10], ['Déguster', 'Observer la robe', 5], ['Boire', 'Julhès', 1], ['Fun Facts', 'À raconter', 3]] as const) {
		await page.goto('/ressources');
		await page.getByRole('navigation', { name: 'Rubriques' }).getByRole('link', { name: title }).click();
		await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
		await page.getByRole('link', { name: new RegExp(`^${first}`) }).click();
		const titles = new Set<string>();
		for (let i = 0; i < count; i++) {
			await expect(page.getByText(/^Source/)).toBeAttached();
			titles.add((await page.getByRole('heading', { level: 1 }).textContent())!);
			const width = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
			expect(width, [...titles].at(-1)).toBeLessThanOrEqual(0);
			const url = page.url();
			await page.getByRole('link', { name: /^(Fiche suivante|Tu as tout lu)/ }).dispatchEvent('click');
			await expect(page).not.toHaveURL(url);
		}
		expect(titles.size).toBe(count);
		await expect(page).toHaveURL(/\/ressources\/rubrique\//);
	}
	expect(errors).toEqual([]);
});

test('les six rubriques tiennent sur un seul écran', async ({ page }) => {
	await page.goto('/ressources');
	const gazette = (await page.getByRole('link', { name: /^La Gazette/ }).boundingBox())!;
	const bar = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!;
	expect(gazette.y + gazette.height).toBeLessThanOrEqual(bar.y);
});

test('deux cépages ont leur portrait, les autres gardent leurs titres et l’absence de données', async ({ page }) => {
	await page.goto('/ressources/cepages');
	await page.getByRole('link', { name: 'Chardonnay' }).click();
	await expect(page.getByRole('list', { name: 'Arômes, climat frais' })).toContainText('Citron');
	await expect(page.getByText('Pas de donnée à date')).toHaveCount(0);
	await page.getByRole('link', { name: 'Retour aux cépages' }).click();
	await page.getByRole('button', { name: 'Raisins blancs' }).click();
	await page.getByRole('link', { name: 'Riesling' }).click();
	await expect(page.getByRole('heading', { name: 'Ses arômes' })).toBeVisible();
	await expect(page.getByText('Pas de donnée à date')).toHaveCount(3);
	await expect(page.getByRole('list', { name: 'Régions' })).toContainText('Alsace');
});

test('la robe évolue avec le temps', async ({ page }) => {
	await page.goto('/ressources/robe-des-rouges');
	await expect(page.getByRole('heading', { name: 'Pourpre' })).toBeVisible();
	const slider = page.getByRole('slider', { name: 'Évolution de la robe' });
	await slider.fill('3');
	await expect(page.getByRole('heading', { name: 'Tuilé' })).toBeVisible();
	await expect(slider).toHaveAttribute('aria-valuetext', 'Tuilé, plus de 15 ans');
});

test('la vinification se suit étape par étape, dans les trois couleurs', async ({ page }) => {
	await page.goto('/ressources/vinification');
	await page.getByRole('button', { name: 'Étape suivante' }).click();
	await expect(page.getByRole('heading', { name: 'Foulage' })).toBeVisible();
	await page.getByRole('button', { name: 'Blanc' }).click();
	await expect(page.getByRole('heading', { name: 'Pressurage rapide' })).toBeVisible();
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
