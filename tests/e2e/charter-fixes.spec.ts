import { expect } from '@playwright/test';
import { test } from './app.ts';

test('répondre au quiz ne déplace rien : le verdict et la suite restent à portée', async ({ page }) => {
	await page.goto('/ressources/quiz/partie?themes=bottles');
	const bottle = page.locator('.bottle');
	await expect(bottle.locator('img')).toBeVisible();
	const height = () => bottle.locator('img').evaluate((img) => (img as HTMLElement).offsetHeight);
	const before = await height();
	await page.getByRole('main').getByRole('listitem').getByRole('button').first().click();
	const next = page.getByRole('button', { name: /Suivante|Voir mon score/ });
	await expect(next).toBeVisible();
	// La photo s'éclaire d'abord : le décalage n'apparaissait qu'une fois l'éclairage fini.
	await page.waitForTimeout(1000);
	expect(Math.abs((await height()) - before)).toBeLessThan(60);
	await next.click();
	await expect(page.getByText('Question 2 sur 5')).toBeVisible();
});

test('le contour du clavier se voit sur une feuille claire posée sur une page sombre', async ({ page }) => {
	await page.goto('/collection/creisses');
	const action = page.locator('main .on-paper').getByRole('link').first();
	await action.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await action.focus();
	await expect(action).not.toHaveCSS('outline-color', 'rgb(255, 255, 255)');
});

test('sans WebGL, les verres de production gardent leur niveau', async ({ page }) => {
	await page.addInitScript(() => {
		const { getContext } = HTMLCanvasElement.prototype;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
			return args[0] === 'webgl2' ? null : Reflect.apply(getContext, this, args);
		} as typeof getContext;
	});
	await page.goto('/regions/provence');
	await page.getByRole('tab', { name: 'Terroir' }).click();
	const levels = page.getByRole('list', { name: 'Ce que la région produit' }).locator('svg rect');
	await expect(levels).toHaveCount(3);
	const [red, white, rose] = await levels.evaluateAll((all) => all.map((rect) => Number(rect.getAttribute('y'))));
	expect(rose).toBeLessThan(red);
	expect(rose).toBeLessThan(white);
});

test('avec une dégustation en attente, la collection tient encore dans un petit écran', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('/deguster');
	await page.locator('button.choice').first().click();
	await expect(page).toHaveURL(/robe/);
	await page.goto('/collection');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
});

test('le sommaire des ressources est posé dès l’arrivée : rien ne bouge tout seul', async ({ page }) => {
	await page.goto('/regions');
	await page.getByRole('link', { name: 'Ressources' }).click();
	const bands = page.getByRole('navigation', { name: 'Rubriques' });
	await expect(bands).toBeVisible();
	const moving = await bands.evaluate((nav) => nav.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName));
	expect(moving.filter((name) => name && !name.includes('sweep'))).toEqual([]);
});
