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

const openExperience = (page: Page) => page.getByRole('button', { name: /Mon expérience/ }).click();

test('mon expérience est repliée : le format et la dernière capsule, le reste au toucher', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('heading', { level: 1, name: /Mon compte/ })).toBeVisible();
	const fold = page.getByRole('button', { name: /Mon expérience/ });
	await expect(fold).toContainText('Magnum');
	await expect(fold).toContainText(/Dernière capsule :\s*Ménage à trois/);
	await expect(fold).toHaveAttribute('aria-expanded', 'false');
	await expect(page.getByText('29 découvertes')).toHaveCount(0);
	await fold.click();
	await expect(page.getByRole('list', { name: 'Formats' }).locator('img[src*=generique]').first()).toBeAttached();
	await expect(page.getByText('29 découvertes')).toBeVisible();
	await expect(page.getByText(/Encore 16 avant le Jéroboam/)).toBeVisible();
});

test('une capsule s’ouvre en grand avec ses paliers, Échap la referme', async ({ page }) => {
	await page.goto('/compte');
	await openExperience(page);
	const caps = page.getByRole('list', { name: 'Capsules' }).getByRole('button');
	await expect(caps).toHaveCount(12);
	await caps.filter({ hasText: 'Tour de France' }).click();
	const sheet = page.getByRole('dialog', { name: 'Tour de France' });
	await expect(sheet.getByText('Argent, obtenue')).toBeVisible();
	await expect(sheet.getByText(/Encore à goûter.*Corse/)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
});

test('toucher une région de la carte ouvre ses chiffres, ses sous-régions et leurs AOC', async ({ page }) => {
	await page.goto('/compte');
	await page.getByRole('link', { name: /^Loire, 8 % des AOC, 3 sur 38/ }).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/compte\/regions\/loire$/);
	await expect(page.getByText('3 AOC goûtées sur 38')).toBeVisible();
	await expect(page.getByText('5 vins, soit 29 % de tout ce que tu as goûté')).toBeVisible();
	await expect(page.getByRole('list', { name: 'Touraine' })).toContainText(/Chinon\s*1\svin, 20\s% de tes vins d’ici/);
	await page.getByRole('button', { name: /Centre-Loire/ }).click();
	await expect(page.getByRole('list', { name: 'Touraine' })).toHaveCount(0);
	await expect(page.getByRole('list', { name: 'Centre-Loire' }).getByRole('listitem')).toHaveCount(6);
});

test('des vins sans AOC se disent, sans faire avancer la région', async ({ page }) => {
	await page.goto('/compte/regions/languedoc-roussillon');
	await expect(page.getByText('Aucune AOC goûtée sur 28')).toBeVisible();
	await expect(page.getByText(/^2\svins sans AOC/)).toBeVisible();
});

test('toucher la carte du doigt ouvre la région, même petite', async ({ page }) => {
	await page.goto('/compte');
	const alsace = page.getByRole('link', { name: /^Alsace, 67 %/ });
	await alsace.scrollIntoViewIfNeeded();
	const box = (await alsace.boundingBox())!;
	await page.mouse.click(box.x - 4, box.y + box.height / 2);
	await expect(page).toHaveURL(/\/compte\/regions\/alsace$/);
});

test('la progression montre l’objectif proche, les sous-régions et les cépages', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('link', { name: /Alsace.*Plus qu’une AOC : Crémant d’Alsace/ })).toBeAttached();
	await expect(page.getByRole('link', { name: /Touraine/ })).toHaveCount(0);
	await page.getByRole('button', { name: 'Tout voir' }).click();
	await expect(page.getByRole('link', { name: /Touraine.*2 sur 10/ })).toBeAttached();
	await page.getByRole('button', { name: 'Raisins blancs' }).click();
	const cluster = page.getByRole('group', { name: 'Raisins blancs' });
	await expect(cluster.getByRole('button', { name: 'Chardonnay, 4 vins' })).toHaveAttribute('aria-pressed', 'true');
	await cluster.getByRole('button', { name: /Savagnin, pas encore goûté/ }).click();
	await expect(page.getByRole('link', { name: 'Voir le cépage' })).toHaveAttribute('href', '/ressources/cepages/savagnin');
	for (const gone of ['Ton vin idéal', 'Mes fiches', '8 rouges', 'Noter un vin']) await expect(page.getByRole('main').getByText(gone)).toHaveCount(0);
});

test('mes infos se remplissent et restent après un rechargement', async ({ page }) => {
	await page.goto('/compte');
	await page.getByRole('button', { name: /Modifier mes infos/ }).click();
	const sheet = page.getByRole('dialog', { name: 'Mes infos' });
	await sheet.getByLabel('Nom').fill('Léa Martin');
	await sheet.getByLabel('Pseudo').fill('@Léa du Vin');
	await sheet.getByLabel('Ville').fill('Lyon');
	await sheet.getByRole('button', { name: 'Enregistrer' }).click();
	await expect(sheet).toBeHidden();
	await page.reload();
	await expect(page.getByRole('button', { name: /Léa Martin.*@lea.du.vin, Lyon/ })).toBeVisible();
});

test('mes chiffres et mes amis mènent à ce qu’ils comptent', async ({ page }) => {
	await page.goto('/compte');
	const infos = page.getByRole('region', { name: 'Mes infos personnelles' });
	await expect(infos.getByRole('link', { name: /3\s*dégustations/ })).toBeVisible();
	await expect(infos.getByRole('link', { name: /17\s*bouteilles/ })).toHaveAttribute('href', '/collection');
	await infos.getByRole('link', { name: /5\s*amis/ }).click();
	await page.getByRole('link', { name: /Hugo T\./ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Hugo T.' })).toBeVisible();
	await page.getByRole('link', { name: /A goûté.*Bandol/ }).click();
	await expect(page).toHaveURL(/\/actus\/hugo-bandol$/);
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
	await expect(page.getByRole('button', { name: /Mon expérience/ })).toContainText('Franc-parler');
	await openExperience(page);
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button', { name: /Franc-parler/ })).toContainText('Or');
});

test('sans carte graphique, les capsules restent visibles', async ({ page }) => {
	await page.addInitScript(() => {
		WebGL2RenderingContext.prototype.getParameter = () => 'SwiftShader';
	});
	await page.goto('/compte');
	await openExperience(page);
	await expect(page.locator('[data-caps]')).toHaveAttribute('data-caps', 'plate');
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button').first()).toBeVisible();
});

test('le compte ne déborde pas en largeur', async ({ page }) => {
	for (const path of ['/compte', '/compte/amis', '/compte/amis/hugo-t', '/compte/regions/languedoc-roussillon']) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
	}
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
	await openExperience(page);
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
