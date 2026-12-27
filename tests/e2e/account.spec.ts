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

test('mon niveau tient en une barre sous mon nom', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('heading', { level: 1, name: /Mon compte/ })).toBeVisible();
	await expect(page.getByRole('button', { name: /Modifier mes infos/ })).toContainText(/Mon expérience :\s*Magnum/);
	for (const gone of ['découvertes', 'avant le Jéroboam', 'Mes amis', 'Plus qu’une AOC']) await expect(page.getByRole('main').getByText(gone)).toHaveCount(0);
});

test('mes capsules défilent ; en toucher une ouvre son détail sur sa page, Échap laisse toutes les autres', async ({ page }) => {
	await page.goto('/compte');
	const strip = page.getByRole('list', { name: 'Mes capsules' }).getByRole('link');
	await expect(strip).toHaveCount(12);
	await expect(strip.first()).toContainText('Or');
	await strip.filter({ hasText: 'Tour de France' }).click();
	await expect(page).toHaveURL(/\/compte\/capsules\?capsule=regions$/);
	const sheet = page.getByRole('dialog', { name: 'Tour de France' });
	await expect(sheet.getByText('Argent, obtenue')).toBeVisible();
	await expect(sheet.getByText(/Encore à goûter.*Corse/)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button')).toHaveCount(12);
});

test('une région s’ouvre sur ses sous-régions, une sous-région sur ses appellations', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('list', { name: 'Régions', exact: true }).getByRole('button')).toHaveCount(12);
	const loire = page.getByRole('button', { name: /^Loire\s*3 sur 45\s*7\s%/ });
	await loire.click();
	await expect(loire).toHaveAttribute('aria-expanded', 'true');
	await page.getByRole('button', { name: /^Touraine\s*2 sur 10\s*20\s%/ }).click();
	const names = page.getByRole('list', { name: 'Touraine' }).getByRole('listitem');
	await expect(names).toHaveCount(10);
	await expect(names.first()).toContainText(/Chinon\s*1\svin/);
	await loire.click();
	await expect(names).toHaveCount(0);
});

test('une IGP et un Vin de France font avancer leur région', async ({ page }) => {
	await page.goto('/compte/regions/languedoc-roussillon');
	await expect(page.getByText(/1 appellation sur 50/)).toBeVisible();
	await page.getByRole('button', { name: /IGP et Vin de France/ }).click();
	await expect(page.getByRole('list', { name: 'IGP et Vin de France' }).getByRole('listitem').first()).toContainText(/Pays d’Hérault\s*1\svin/);
	await page.goto('/compte/regions/sud-ouest');
	await page.getByRole('button', { name: /IGP et Vin de France/ }).click();
	await expect(page.getByRole('list', { name: 'IGP et Vin de France' }).getByRole('listitem').first()).toContainText(/Vin de France\s*1\svin/);
});

test('la carte mène à la région, au clavier comme au doigt, même petite', async ({ page }) => {
	await page.goto('/compte');
	await page.getByRole('link', { name: /^Loire, 7 % des appellations, 3 sur 45/ }).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/compte\/regions\/loire$/);
	await expect(page.getByText('5 vins, soit 29 % de tout ce que tu as goûté')).toBeVisible();
	await page.goto('/compte');
	const alsace = page.getByRole('link', { name: /^Alsace, 50 %/ });
	await alsace.scrollIntoViewIfNeeded();
	const box = (await alsace.boundingBox())!;
	await page.mouse.click(box.x - 4, box.y + box.height / 2);
	await expect(page).toHaveURL(/\/compte\/regions\/alsace$/);
});

test('la grappe nomme les cépages goûtés, plus foncés quand on en a bu davantage', async ({ page }) => {
	await page.goto('/compte');
	const cluster = page.getByRole('list', { name: 'Cépages goûtés' }).getByRole('link');
	await expect(cluster).toHaveCount(7);
	await page.getByRole('button', { name: 'Raisins blancs' }).click();
	await expect(cluster).toHaveCount(4);
	await expect(page.getByRole('link', { name: 'Chardonnay, 4 vins' })).toHaveAttribute('data-shade', '4');
	await expect(page.getByRole('link', { name: 'Riesling, 2 vins' })).toHaveAttribute('data-shade', '2');
	// Chaque nom tient dans son grain.
	expect(await cluster.evaluateAll((all) => all.filter((berry) => berry.scrollWidth > berry.clientWidth).length)).toBe(0);
	await page.getByRole('button', { name: 'Encore 44 à découvrir' }).click();
	await expect(page.getByRole('link', { name: 'Savagnin', exact: true })).toHaveAttribute('href', '/ressources/cepages/savagnin');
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
	await infos.getByRole('link', { name: /3\s*dégustations/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Mes dégustations' })).toBeVisible();
	await expect(page.getByRole('link', { name: /Dégustation n° 3/ })).toHaveAttribute('href', '/ressources/gazette/3');
	await page.goto('/compte');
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
	await expect(page.getByRole('list', { name: 'Mes capsules' }).getByRole('link', { name: /Franc-parler/ })).toContainText('Or');
});

test('sans carte graphique, les capsules restent visibles', async ({ page }) => {
	await page.addInitScript(() => {
		WebGL2RenderingContext.prototype.getParameter = () => 'SwiftShader';
	});
	await page.goto('/compte/capsules');
	await expect(page.locator('[data-caps]')).toHaveAttribute('data-caps', 'plate');
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button').first()).toBeVisible();
});

test('le compte ne déborde pas en largeur', async ({ page }) => {
	for (const path of ['/compte', '/compte/capsules', '/compte/degustations', '/compte/amis', '/compte/amis/hugo-t', '/compte/regions/languedoc-roussillon']) {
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
	await page.goto('/compte/capsules');
	const board = page.locator('[data-caps="webgl"]');
	await expect(board).toBeVisible();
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
