import { expect } from '@playwright/test';
import { test } from './app.ts';

const map = 'Carte des régions';

test('la France entière tient à l’écran, avec ses douze régions', async ({ page }) => {
	await page.goto('/regions');
	const links = page.getByRole('navigation', { name: map }).getByRole('link');
	await expect(links).toHaveCount(12);
	const { width, height } = page.viewportSize()!;
	for (const link of await links.all()) {
		const box = (await link.boundingBox())!;
		expect(box.x, (await link.textContent())!).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(width);
		expect(box.y + box.height).toBeLessThanOrEqual(height);
	}
});

test('un seul appui ouvre la région, par son nom ou sur la carte', async ({ page }) => {
	await page.goto('/regions');
	await page.getByRole('link', { name: /^Alsace/ }).click();
	await expect(page).toHaveURL(/\/regions\/alsace$/);
	await page.getByRole('link', { name: 'Retour à la carte' }).click();
	await expect(page).toHaveURL(/\/regions$/);
	const provence = (await page.locator('[data-region="Provence"]').boundingBox())!;
	await page.mouse.click(provence.x + provence.width * 0.6, provence.y + provence.height * 0.5);
	await expect(page.getByRole('heading', { level: 1, name: 'Provence' })).toBeVisible();
});

test('les onglets montrent une partie à la fois', async ({ page }) => {
	await page.goto('/regions/alsace');
	await expect(page.getByRole('tabpanel')).toHaveCount(1);
	await expect(page.getByRole('tab')).toHaveText(['Terroir', 'Cépages', 'AOC', 'Bouteilles', 'Marqueurs']);
	await expect(page.getByRole('list', { name: 'Millésimes' }).getByRole('listitem')).toHaveCount(12);
	await page.getByRole('tab', { name: 'Cépages' }).click();
	await expect(page.getByRole('list', { name: 'Millésimes' })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Riesling, 21 %, goûté dans 2 vins' })).toBeVisible();
	await page.getByRole('tab', { name: 'Cépages' }).press('ArrowRight');
	await expect(page.getByRole('tab', { name: 'AOC' })).toBeFocused();
	await page.getByRole('tab', { name: 'Bouteilles' }).click();
	await expect(page.getByRole('list', { name: 'Mes bouteilles, blancs' }).getByRole('link')).toHaveCount(2);
	await expect(page.getByText('Pas de bouteille')).toHaveCount(2);
});

test('les AOC se rangent par sous-régions ; un numéro en couleur dit que j’y ai goûté un vin', async ({ page }) => {
	await page.goto('/regions/loire');
	await page.getByRole('tab', { name: 'AOC' }).click();
	const folders = page.getByRole('list', { name: 'Le vignoble' }).locator('button.folder');
	await expect(folders).toHaveCount(7);
	await expect(folders.first()).toContainText('AOC régionales');
	await folders.filter({ hasText: 'Touraine' }).click();
	const panel = page.getByRole('tabpanel');
	await expect(panel.getByRole('link', { name: /Cheverny ?, déjà goûtée/ })).toBeVisible();
	await expect(panel.getByRole('link', { name: /Vouvray/ })).not.toHaveAccessibleName(/goûtée/);
	await expect(panel.locator('[data-bottle]')).toHaveCount(0);
	await panel.getByRole('link', { name: 'Voir sur la carte' }).click();
	await expect(page).toHaveURL(/\/regions\/loire\/touraine$/);
});

test('un sceau sur une AOC ouvre ses crus, et chaque cru mène à sa carte', async ({ page }) => {
	await page.goto('/regions/bourgogne');
	await page.getByRole('tab', { name: 'AOC' }).click();
	await page.getByRole('button', { name: /^Côte de Nuits/ }).click();
	const panel = page.getByRole('tabpanel');
	await expect(panel.getByRole('link', { name: /Clos de Vougeot/ })).toHaveCount(0);
	await expect(panel.getByRole('button', { name: /: Marsannay$/ })).toHaveCount(0);
	await panel.getByRole('button', { name: 'Premiers crus : Fixin' }).click();
	await expect(panel.getByText('Pas de donnée à date')).toBeVisible();
	await panel.getByRole('button', { name: 'Grands crus, Premiers crus : Vougeot' }).click();
	await panel.getByRole('list', { name: 'Grands crus, Vougeot' }).getByRole('link', { name: /Clos de Vougeot/ }).click();
	await expect(page).toHaveURL(/\/cote-de-nuits\/clos-de-vougeot$/);
	await expect(page.locator('path[data-appellation="clos-de-vougeot"]')).toHaveClass(/chosen/);
});

test('dans le Pays nantais, les crus communaux se rangent sous Muscadet Sèvre-et-Maine', async ({ page }) => {
	await page.goto('/regions/loire/pays-nantais');
	await page.getByRole('tab', { name: 'AOC' }).click();
	const panel = page.getByRole('tabpanel');
	await expect(panel.getByRole('heading', { level: 3 })).toHaveText(['AOC régionales', 'AOC sous-régionales', 'AOC locales']);
	await panel.getByRole('button', { name: 'Crus communaux : Muscadet Sèvre-et-Maine' }).click();
	await expect(panel.getByRole('list', { name: 'Crus communaux, Muscadet Sèvre-et-Maine' }).getByRole('link')).toHaveCount(5);
	await panel.getByRole('link', { name: 'Le Pallet' }).click();
	await expect(page).toHaveURL(/\/pays-nantais\/le-pallet$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Le Pallet' })).toBeVisible();
});

test('les marqueurs attendent leur couleur, puis la prennent quand je les note dans un vin d’ici', async ({ page }) => {
	const note = {
		id: 'n1', startedAt: '2026-12-20T10:00:00Z', savedAt: '2026-12-20T10:00:00Z', color: 'red', aromas: ['violette', 'cuir'], customAromas: [], rating: 4,
		robe: { hue: 'grenat', intensity: 3, clarity: 4, viscosity: 3 }, identity: { region: 'Loire', appellation: 'Chinon' }
	};
	await page.addInitScript((notes) => localStorage.setItem('divinalisa.notebook.v1', notes), JSON.stringify([note]));
	await page.goto('/regions/loire');
	await page.getByRole('tab', { name: 'Marqueurs' }).click();
	const reds = page.getByRole('list', { name: 'Marqueurs, vins rouges' });
	await expect(reds.locator('[data-noted=true]')).toHaveText([/Violette/, /Cuir/]);
	await expect(page.getByRole('list', { name: 'Marqueurs, vins blancs' }).locator('[data-noted=true]')).toHaveCount(0);
});

test('sur la carte, une bouteille mène à sa fiche ; au retour, l’onglet est le même', async ({ page }) => {
	await page.goto('/regions/loire');
	await page.getByRole('tab', { name: 'AOC' }).click();
	const bottles = page.getByRole('list', { name: 'Mes bouteilles sur la carte' }).getByRole('link');
	await expect(bottles).toHaveCount(5);
	const { width } = page.viewportSize()!;
	for (const bottle of await bottles.all()) {
		const box = (await bottle.boundingBox())!;
		expect(box.x).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(width);
	}
	await bottles.filter({ has: page.locator('[data-bottle="cheverny"]') }).click();
	await expect(page).toHaveURL(/\/collection\/cheverny$/);
	await page.goBack();
	await expect(page.getByRole('tab', { name: 'AOC' })).toHaveAttribute('aria-selected', 'true');
});

test('région, sous-région, AOC : la même carte s’approche, et chaque retour remonte d’un cran', async ({ page }) => {
	await page.goto('/regions/loire');
	const ground = page.locator('[data-level] svg.ground > g');
	await ground.evaluate((element) => element.setAttribute('data-same', ''));
	await page.getByRole('navigation', { name: 'Sur la carte' }).getByRole('link', { name: 'Touraine' }).click();
	await expect(page).toHaveURL(/\/regions\/loire\/touraine$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Touraine' })).toBeVisible();
	await expect(page.getByRole('list', { name: 'Mes bouteilles sur la carte' }).getByRole('link')).toHaveCount(2);
	await page.getByRole('tab', { name: 'AOC' }).click();
	await page.getByRole('list', { name: 'AOC locales' }).getByRole('link', { name: /^\d+ Cheverny/ }).click();
	await expect(page).toHaveURL(/\/regions\/loire\/touraine\/cheverny$/);
	await expect(page.getByRole('list', { name: 'Couleurs de vin' }).first()).toContainText('Blanc');
	await expect(page.locator('path[data-appellation="cheverny"]')).toHaveClass(/chosen/);
	await expect(page.locator('[data-same]')).toHaveCount(1);
	await page.getByRole('link', { name: 'Retour à Touraine' }).click();
	await expect(page).toHaveURL(/\/regions\/loire\/touraine$/);
	await page.getByRole('link', { name: 'Retour à Loire' }).click();
	await expect(page).toHaveURL(/\/regions\/loire$/);
});

test('toucher un vignoble ouvre sa sous-région, puis son AOC', async ({ page }) => {
	/** Un doigt se pose sur la couleur, pas sur l'étiquette : un point du vignoble que rien ne recouvre. */
	const touch = async (selector: string) => {
		const spot = await page.locator(selector).evaluate((path) => {
			const { left, top, width, height } = path.getBoundingClientRect();
			for (let row = 1; row < 20; row++)
				for (let column = 1; column < 20; column++) {
					const [x, y] = [Math.round(left + (width * column) / 20), Math.round(top + (height * row) / 20)];
					const around = [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]];
					if (around.every(([across, down]) => document.elementFromPoint(x + across, y + down) === path)) return { x, y };
				}
		});
		expect(spot, selector).toBeDefined();
		await page.touchscreen.tap(spot!.x, spot!.y);
	};
	await page.goto('/regions/bordelais');
	await page.waitForTimeout(1200);
	await touch('path[data-area="blayais-et-bourgeais"]');
	await expect(page.getByRole('heading', { level: 1, name: 'Blayais et Bourgeais' })).toBeVisible();
	await page.waitForTimeout(1200);
	await touch('path[data-appellation="cotes-de-bourg"]');
	await expect(page).toHaveURL(/blayais-et-bourgeais\/cotes-de-bourg$/);
});

test('les étiquettes de la carte restent dans l’écran et ne se recouvrent pas', async ({ page }) => {
	for (const [path, name] of [['/regions/bourgogne', 'Sur la carte'], ['/regions/alsace/haut-rhin', 'Appellations, Haut-Rhin'], ['/regions/sud-ouest', 'Sur la carte']]) {
		await page.goto(path);
		const links = page.getByRole('navigation', { name }).getByRole('link');
		await expect(links.first()).toBeVisible();
		await page.waitForTimeout(1200);
		const boxes = await links.evaluateAll((all) => all.map((link) => link.getBoundingClientRect().toJSON() as DOMRect));
		for (const [index, a] of boxes.entries()) {
			expect(a.left).toBeGreaterThanOrEqual(0);
			expect(a.right).toBeLessThanOrEqual(page.viewportSize()!.width);
			for (const b of boxes.slice(index + 1)) expect(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1).toBe(false);
		}
	}
});

test('la carte se prend en main : de près les noms des AOC, de loin la France entière', async ({ page }) => {
	await page.goto('/regions/loire');
	const atlas = page.locator('[data-level]');
	await expect(atlas).toHaveAttribute('data-detail', 'home');
	await page.waitForTimeout(1200);
	const zoom = (ratio: number) =>
		atlas.evaluate((element, deltaY) => {
			const { left, top, width, height } = element.getBoundingClientRect();
			element.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY, clientX: left + width / 2, clientY: top + height / 2, cancelable: true }));
		}, -100 * Math.log(ratio));
	await zoom(3);
	await expect(atlas).toHaveAttribute('data-detail', 'near');
	await expect(page.locator('path[data-appellation="vouvray"]')).toHaveCount(1);
	await page.getByRole('button', { name: 'Recentrer' }).click();
	await expect(atlas).toHaveAttribute('data-detail', 'home');
	await zoom(0.01);
	await expect(atlas).toHaveAttribute('data-detail', 'far');
	await page.waitForTimeout(1200);
	const country = (await page.locator('path.france').boundingBox())!;
	const { width } = page.viewportSize()!;
	expect(country.x).toBeGreaterThanOrEqual(0);
	expect(country.x + country.width).toBeLessThanOrEqual(width);
	expect(country.y).toBeGreaterThanOrEqual(0);
});

test('une AOC montre ses vraies vignes ; la petite France ramène aux régions', async ({ page }) => {
	await page.goto('/regions/loire/touraine/vouvray');
	await expect(page.locator('path[data-vine="vouvray"]')).toHaveCount(1);
	await page.getByRole('link', { name: 'Toute la France' }).click();
	await expect(page).toHaveURL(/\/regions$/);
});

test('une adresse inconnue ne montre pas une carte vide', async ({ page }) => {
	await page.goto('/regions/loire/atlantide');
	await expect(page.getByText('Ce lieu n’est pas sur la carte')).toBeVisible();
});

test('une région sans fiche garde ses titres et le signale', async ({ page }) => {
	await page.goto('/regions/savoie');
	for (const name of ['En chiffres', 'La production', 'Millésimes']) await expect(page.getByRole('heading', { name })).toBeVisible();
	// Les vignettes, cinq chiffres, la production, le climat, les sols et les millésimes : tout ce qu'il reste à remplir.
	await expect(page.getByText('Pas de donnée à date')).toHaveCount(10);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
