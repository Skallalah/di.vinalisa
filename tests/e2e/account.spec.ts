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

test('trois parties : le chapeau, mes succès, puis mes dégustations', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Mon compte/);
	await expect(page.getByRole('heading', { level: 2 })).toHaveText([/Mes succès/, /Mes dégustations/]);
	await expect(page.getByRole('heading', { level: 3 })).toHaveText([/Mes capsules/, /Mon vignoble/, /Mes cépages/]);
	// Aucun titre ne s'écrit comme un autre niveau.
	const looks = await page.evaluate(() => ['h1 span', 'h2', 'h3'].map((selector) => {
		const { fontFamily, fontSize, textTransform } = getComputedStyle(document.querySelector(`main ${selector}`)!);
		return [fontFamily, fontSize, textTransform].join();
	}));
	expect(new Set(looks).size).toBe(3);
});

test('le niveau ouvre le détail des formats passés et à venir', async ({ page }) => {
	await page.goto('/compte');
	await page.getByRole('link', { name: /Mon niveau :\s*Magnum/ }).click();
	await expect(page).toHaveURL(/\/compte\/niveau$/);
	await expect(page.getByRole('list', { name: 'Mon niveau' })).toContainText('Magnum');
	await expect(page.getByRole('list', { name: 'Déjà passées' }).getByRole('listitem')).toHaveText([/Demie/, /Bouteille/]);
	await expect(page.getByRole('list', { name: 'À venir' }).getByRole('listitem')).toHaveCount(5);
});

test('l’aperçu ne montre que mes capsules ; leur page les montre toutes', async ({ page }) => {
	await page.goto('/compte');
	const strip = page.getByRole('list', { name: 'Mes capsules' }).getByRole('link');
	await expect(strip).toHaveCount(5);
	await expect(strip.first()).toContainText('Or');
	await page.getByRole('link', { name: 'Mes capsules', exact: true }).click();
	await expect(page.getByRole('list', { name: 'Capsules' }).getByRole('button')).toHaveCount(12);
	await page.goBack();
	await strip.filter({ hasText: 'Tour de France' }).click();
	await expect(page).toHaveURL(/\/compte\/capsules\?capsule=regions$/);
	const sheet = page.getByRole('dialog', { name: 'Tour de France' });
	await expect(sheet.getByText('Argent, obtenue')).toBeVisible();
	await expect(sheet.getByText(/Encore à goûter.*Corse/)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
});

test('un écran par niveau : la région, la sous-région, l’appellation, puis la bouteille', async ({ page }) => {
	await page.goto('/compte');
	await page.getByRole('link', { name: /^Loire, 7 % des appellations, 3 sur 45/ }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('heading', { level: 1, name: 'Loire' })).toBeVisible();
	const areas = page.getByRole('list', { name: 'Sous-régions' }).getByRole('link');
	await expect(areas).toHaveText([/Touraine/, /Centre-Loire/, /Pays nantais/, /Anjou et Saumur/, /Auvergne/, /Appellations régionales/]);
	await areas.first().click();
	await expect(page.getByRole('heading', { level: 1, name: 'Touraine' })).toBeVisible();
	await expect(page.getByText('2 appellations sur 12')).toBeVisible();
	await expect(page.getByRole('list', { name: 'À découvrir' }).getByRole('link')).toHaveCount(10);
	await page.getByRole('list', { name: 'Déjà goûtées' }).getByRole('link', { name: /Chinon/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Chinon' })).toBeVisible();
	await expect(page.getByRole('list', { name: 'Mes bouteilles' }).getByRole('link')).toHaveText([/Blanc Bec/]);
	// Le retour remonte d'un niveau à la fois.
	await page.getByRole('link', { name: 'Touraine', exact: true }).click();
	await page.getByRole('link', { name: 'Loire', exact: true }).click();
	await page.getByRole('link', { name: 'Mes régions', exact: true }).click();
	await expect(page.getByRole('heading', { level: 1, name: /Mes régions/ })).toBeVisible();
});

test('une appellation à découvrir le dit, et une adresse inconnue aussi', async ({ page }) => {
	await page.goto('/compte/regions/bordelais/medoc/pauillac');
	await expect(page.getByRole('heading', { name: 'Pas encore goûtée' })).toBeVisible();
	// L'app ne sait pas où est Pauillac : aucun point ne prétend le montrer.
	await expect(page.locator('header svg circle')).toHaveCount(0);
	await page.goto('/compte/regions/bordelais/touraine');
	await expect(page.getByText('Cette sous-région n’existe pas')).toBeVisible();
});

test('toucher à côté d’une petite région l’ouvre ; ailleurs, la carte mène à toutes les régions', async ({ page }) => {
	await page.goto('/compte');
	const alsace = page.getByRole('link', { name: /^Alsace, 50 %/ });
	await alsace.scrollIntoViewIfNeeded();
	const box = (await alsace.boundingBox())!;
	await page.mouse.click(box.x - 4, box.y + box.height / 2);
	await expect(page).toHaveURL(/\/compte\/regions\/alsace$/);
	await page.goto('/compte');
	const map = page.getByRole('group', { name: 'Carte de ma progression' });
	await map.scrollIntoViewIfNeeded();
	const country = (await map.boundingBox())!;
	// Le Limousin : pas de vignoble sur la carte.
	await page.mouse.click(country.x + country.width * 0.47, country.y + country.height * 0.55);
	await expect(page).toHaveURL(/\/compte\/regions$/);
	await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(12);
});

test('une IGP et un Vin de France font avancer leur région', async ({ page }) => {
	await page.goto('/compte/regions/languedoc-roussillon');
	await expect(page.getByText(/1 appellation sur 50/)).toBeVisible();
	await page.getByRole('link', { name: /Appellations régionales/ }).click();
	await expect(page.getByRole('list', { name: 'Déjà goûtées' }).getByRole('link')).toHaveText([/IGP Pays d’Hérault\s*1\svin/]);
	await page.goto('/compte/regions/sud-ouest/appellations-regionales');
	await expect(page.getByRole('list', { name: 'Déjà goûtées' }).getByRole('link')).toHaveText([/Vin de France\s*1\svin/]);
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
	const infos = page.getByRole('region', { name: 'Mes infos personnelles' });
	await expect(infos.getByText('Léa Martin')).toBeVisible();
	await expect(infos.getByText('@lea.du.vin, Lyon')).toBeVisible();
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
	for (const path of ['/compte', '/compte/niveau', '/compte/capsules', '/compte/degustations', '/compte/amis', '/compte/amis/hugo-t', '/compte/regions', '/compte/regions/languedoc-roussillon', '/compte/regions/bourgogne/chablis-et-auxerrois', '/compte/regions/loire/touraine/saint-nicolas-de-bourgueil']) {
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
