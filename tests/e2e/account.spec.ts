import { expect, type Page, type Locator } from '@playwright/test';
import { test } from './app.ts';

const fillNote = async (page: Page, ratings: number[]) => {
	for (const rating of ratings) {
		await page.goto('/deguster');
		await page.getByRole('button', { name: 'Vin rouge' }).click();
		await page.getByRole('link', { name: 'Étape 5, Mon avis' }).click();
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

test('chaque région porte son pourcentage ; la toucher la range à gauche de ses chiffres', async ({ page }) => {
	await page.goto('/compte');
	const map = page.getByRole('group', { name: 'Carte de ma progression' });
	await expect(map.getByRole('button')).toHaveCount(12);
	const loire = map.getByRole('button', { name: 'Loire, 4 % des appellations, 3 sur 67' });
	await expect(loire).toContainText(/4\s%/);
	await loire.focus();
	await page.keyboard.press('Enter');
	const panel = map.getByRole('region', { name: 'Loire' });
	await expect(panel.getByText('3 appellations sur 67')).toBeVisible();
	await expect(panel.getByRole('listitem')).toHaveText([
		/Centre-Loire\s*13\s%/, /Touraine\s*10\s%/, /Pays nantais\s*0\s%/, /Anjou et Saumur\s*0\s%/, /Haut-Poitou\s*0\s%/, /Auvergne\s*0\s%/, /Appellations régionales\s*0\s%/
	]);
	// La région s'arrête là où ses chiffres commencent.
	const left = (await panel.boundingBox())!.x;
	await expect.poll(async () => {
		const vines = (await map.locator('[data-region="Loire"]').boundingBox())!;
		return vines.x >= 0 && vines.x + vines.width <= left + 6;
	}).toBe(true);
	await page.keyboard.press('Enter');
	await expect(panel).toHaveCount(0);
	await expect(loire).toBeFocused();
	await expect(page).toHaveURL(/\/compte$/);
});

/** Deux doigts posés au milieu de la carte, qui s'écartent. */
async function pinchOut(map: Locator, spreads: number[]) {
	await map.evaluate((element, spreads) => {
		const { left, top, width, height } = element.getBoundingClientRect();
		const send = (type: string, spread?: number) => {
			const event = new Event(type, { bubbles: true, cancelable: true });
			const [x, y] = [left + width * 0.68, top + height * 0.5];
			const touches = spread ? [{ clientX: x - spread / 2, clientY: y }, { clientX: x + spread / 2, clientY: y }] : [];
			Object.defineProperty(event, 'touches', { value: touches });
			element.dispatchEvent(event);
			return event.defaultPrevented;
		};
		send('touchstart', spreads[0]);
		// La page, elle, ne doit pas zoomer.
		if (!spreads.map((spread) => send('touchmove', spread)).every(Boolean)) throw new Error('Le navigateur zoome la page');
		send('touchend');
	}, spreads);
}

test('la carte se zoome avec deux doigts, et les sous-régions montrent leur pourcentage', async ({ page }) => {
	await page.goto('/compte');
	const map = page.getByRole('group', { name: 'Carte de ma progression' });
	await map.scrollIntoViewIfNeeded();
	await expect(map.getByText('Côte de Beaune')).toHaveCount(0);
	const vines = map.locator('[data-region="Bourgogne"]');
	const before = (await vines.boundingBox())!.width;
	await pinchOut(map, [60, 120, 240, 300]);
	await expect.poll(async () => (await vines.boundingBox())!.width / before).toBeGreaterThan(4);
	await expect(map.getByText(/Côte de Beaune\s*0\s%/)).toBeVisible();
	await map.getByRole('button', { name: 'Toute la France' }).click();
	await expect.poll(async () => (await vines.boundingBox())!.width / before).toBeCloseTo(1, 1);
	await expect(map.getByRole('button', { name: 'Toute la France' })).toHaveCount(0);
});

test('toucher à côté d’une petite région la choisit ; toucher ailleurs rend toute la France', async ({ page }) => {
	await page.goto('/compte');
	const map = page.getByRole('group', { name: 'Carte de ma progression' });
	await map.scrollIntoViewIfNeeded();
	const alsace = (await map.locator('[data-region="Alsace"]').boundingBox())!;
	await page.mouse.click(alsace.x + alsace.width + 3, alsace.y + alsace.height * 0.15);
	const panel = map.getByRole('region', { name: 'Alsace' });
	await expect(panel.getByText('2 appellations sur 4')).toBeVisible();
	// Une seule famille : la répéter sous le total n'apprendrait rien.
	await expect(panel.getByRole('listitem')).toHaveCount(0);
	await page.waitForTimeout(1100);
	const frame = (await map.boundingBox())!;
	await page.mouse.click(frame.x + 12, frame.y + frame.height * 0.25);
	await expect(panel).toHaveCount(0);
});

test('une IGP et un Vin de France font avancer leur région', async ({ page }) => {
	await page.goto('/compte');
	const map = page.getByRole('group', { name: 'Carte de ma progression' });
	await expect(map.getByRole('button', { name: /^Languedoc-Roussillon, .* 1 sur 52$/ })).toBeVisible();
	await expect(map.getByRole('button', { name: /^Sud-Ouest, .* 1 sur 45$/ })).toBeVisible();
});

test('la vigne porte les cépages goûtés, plus gros quand on en a bu davantage', async ({ page }) => {
	await page.goto('/compte');
	await expect(page.getByRole('list', { name: 'Raisins noirs' }).getByRole('link')).toHaveCount(7);
	await page.getByRole('button', { name: 'Raisins blancs' }).click();
	const bunches = page.getByRole('list', { name: 'Raisins blancs' }).getByRole('link');
	await expect(bunches).toHaveCount(4);
	const heightOf = async (name: RegExp) => (await page.getByRole('link', { name }).locator('.picture').boundingBox())!.height;
	expect(await heightOf(/^Chardonnay, 4 vins/)).toBeGreaterThan(await heightOf(/^Riesling, 2 vins/));
	await page.getByRole('button', { name: /^Voir les \d+ à découvrir/ }).click();
	const savagnin = page.getByRole('link', { name: 'Savagnin, pas encore goûté' });
	await expect(savagnin).toHaveAttribute('data-tasted', 'false');
	await expect(savagnin).toHaveAttribute('href', '/di.vinalisa/ressources/cepages/savagnin');
	// Chaque nom tient de son côté du cep.
	expect(await bunches.evaluateAll((all) => all.filter((bunch) => bunch.querySelector('strong')!.scrollWidth > bunch.clientWidth).length)).toBe(0);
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
	await expect(infos.getByRole('link', { name: /17\s*bouteilles/ })).toHaveAttribute('href', '/di.vinalisa/collection');
	await infos.getByRole('link', { name: /3\s*dégustations/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Mes dégustations' })).toBeVisible();
	await expect(page.getByRole('link', { name: /Dégustation n° 3/ })).toHaveAttribute('href', '/di.vinalisa/ressources/gazette/3');
	await page.goto('/compte');
	await infos.getByRole('link', { name: /3\s*amis/ }).click();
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
	for (const path of ['/compte', '/compte/niveau', '/compte/capsules', '/compte/degustations', '/compte/amis', '/compte/amis/hugo-t', ]) {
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
