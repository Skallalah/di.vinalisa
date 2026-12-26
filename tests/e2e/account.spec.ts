import { expect, test, type Page } from '@playwright/test';

const fillNote = async (page: Page, ratings: number[]) => {
	for (const rating of ratings) {
		await page.goto('/deguster');
		await page.getByRole('button', { name: 'Vin rouge' }).click();
		await page.getByRole('link', { name: 'Étape 5, Le vin' }).click();
		await page.getByRole('radio', { name: `${rating} sur 5` }).check({ force: true });
		await page.getByRole('button', { name: 'Enregistrer' }).click();
		await expect(page).toHaveURL(/\/collection\/.+/);
	}
};

test('le compte montre le format atteint et ce qui manque pour le suivant', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('heading', { level: 1, name: /Mon compte/ })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Magnum' })).toBeVisible();
	await expect(page.getByText('29 découvertes')).toBeVisible();
	await expect(page.getByText(/Encore 16 avant le Jéroboam/)).toBeVisible();
});

test('une capsule s’ouvre en grand avec ses paliers, Échap la referme', async ({ page }) => {
	await page.goto('/compte');
	const caps = page.getByRole('list', { name: 'Capsules' }).getByRole('button');
	await expect(caps).toHaveCount(12);
	await caps.filter({ hasText: 'Tour de France' }).click();
	const sheet = page.getByRole('dialog', { name: 'Tour de France' });
	await expect(sheet.getByText('Argent, obtenue')).toBeVisible();
	await expect(sheet.getByText(/Encore à goûter.*Corse/)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
});

test('toucher une région montre les vins qu’on y a goûtés', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('heading', { name: '8 régions sur 12' })).toBeAttached();
	await page.getByRole('button', { name: /^Jura/ }).click();
	await page.getByRole('group', { name: 'Vins de la région' }).getByRole('link', { name: /Arbois/ }).click();
	await expect(page).toHaveURL(/\/collection\/arbois$/);
});

test('une fiche qui débloque une capsule la fait surgir, une seule fois', async ({ page }) => {
	await fillNote(page, [1]);
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await fillNote(page, [5]);
	const reward = page.getByRole('dialog', { name: 'Franc-parler' });
	await expect(reward).toBeVisible();
	await expect(reward.getByText('Capsule d’or')).toBeVisible();
	await reward.getByRole('button', { name: 'Continuer' }).click();
	await expect(reward).toBeHidden();
	await page.goto('/compte');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button', { name: /Franc-parler/ })).toContainText('Or');
});

test('sans carte graphique, les capsules restent visibles', async ({ page }) => {
	await page.addInitScript(() => {
		WebGL2RenderingContext.prototype.getParameter = () => 'SwiftShader';
	});
	await page.goto('/compte');
	await expect(page.locator('[data-caps]')).toHaveAttribute('data-caps', 'plate');
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button').first()).toBeVisible();
});

test('le compte ne déborde pas en largeur', async ({ page }) => {
	await page.goto('/compte');
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('les capsules reviennent quand le téléphone a coupé la 3D', async ({ page }) => {
	await page.addInitScript(() => {
		const contexts: WebGL2RenderingContext[] = [];
		Object.assign(window, { contexts });
		const getContext = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
			const context = Reflect.apply(getContext, this, args);
			if (args[0] === 'webgl2' && context) contexts.push(context);
			return context;
		} as typeof getContext;
	});
	await page.goto('/compte');
	const board = page.locator('[data-caps="webgl"]');
	await expect(board).toBeVisible();
	await page.getByRole('heading', { name: 'Mes capsules' }).evaluate((title) => title.scrollIntoView());
	const paintedPixels = () =>
		board.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
			const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
			let count = 0;
			for (let i = 3; i < data.length; i += 400) if (data[i] > 250) count++;
			return count;
		});
	await expect.poll(paintedPixels).toBeGreaterThan(200);
	await page.evaluate(() => {
		for (const context of (window as unknown as { contexts: WebGL2RenderingContext[] }).contexts)
			context.getExtension('WEBGL_lose_context')?.loseContext();
	});
	await page.waitForTimeout(200);
	await page.evaluate(() => scrollBy(0, 40));
	await page.waitForTimeout(600);
	expect(await paintedPixels()).toBeGreaterThan(200);
});
