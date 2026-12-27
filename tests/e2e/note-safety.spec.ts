import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';
import { choose } from './choices.ts';

const draft = {
	id: 'd1', color: 'red', robe: { hue: 'grenat', intensity: 3, clarity: 4, viscosity: 3 }, startedAt: '2026-03-02T19:00:00.000Z',
	palate: { body: 3, tannins: 3, alcohol: 3, acidity: 3, sugar: 2, length: 3 }, aromas: [], rating: 4,
	identity: { region: '', appellation: 'Chinon', estate: '', grape: '', vintage: '', price: '', photo: '', comment: '' }
};
const note = { ...draft, id: 'n1', savedAt: '2026-03-02T20:00:00.000Z' };

const seed = (page: Page, content: { draft?: object; notes?: object[] }) =>
	page.addInitScript(({ draft, notes }) => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		if (draft) localStorage.setItem('divinalisa.tasting-note-draft.v1', JSON.stringify(draft));
		if (notes) localStorage.setItem('divinalisa.notebook.v1', JSON.stringify(notes));
	}, content);
/** Un téléphone dont le stockage est limité à ce nombre de caractères. */
const limitStorage = (page: Page, limit: number) =>
	page.addInitScript((limit) => {
		const write = Storage.prototype.setItem;
		Storage.prototype.setItem = function (key, value) {
			let used = value.length;
			for (const other of Object.keys(this)) if (other !== key) used += this.getItem(other)!.length;
			if (this === localStorage && used > limit) throw new DOMException('plein', 'QuotaExceededError');
			write.call(this, key, value);
		};
	}, limit);
const addPhoto = async (page: Page) => {
	const png = await page.evaluate(() => {
		const canvas = Object.assign(document.createElement('canvas'), { width: 400, height: 800 });
		const surface = canvas.getContext('2d')!;
		for (let i = 0; i < 3000; i++) {
			surface.fillStyle = `hsl(${i * 47} 70% 50%)`;
			surface.fillRect((i * 37) % 400, (i * 91) % 800, 30, 30);
		}
		return canvas.toDataURL('image/png').split(',')[1];
	});
	await page.getByLabel('Photo de la bouteille').setInputFiles({ name: 'v.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
};
const stored = (page: Page, key: string) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), `divinalisa.${key}.v1`);
const save = (page: Page) => page.getByRole('button', { name: 'Enregistrer' }).click();

test.describe('animations réduites', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });
	test('la structure et la fiche s’ouvrent', async ({ page }) => {
		await seed(page, { draft, notes: [note] });
		await page.goto('/deguster/bouche');
		await page.getByRole('slider', { name: 'Corps' }).press('ArrowRight');
		await expect(page.getByRole('slider', { name: 'Corps' })).toHaveValue('4');
		await page.goto('/collection/n1');
		await expect(page.getByRole('heading', { level: 1, name: 'Chinon' })).toBeVisible();
	});
});

test('la goutte cesse de calculer une fois au repos', async ({ page }) => {
	await page.addInitScript(() => {
		const request = window.requestAnimationFrame.bind(window);
		Object.assign(window, { frames_: 0 });
		window.requestAnimationFrame = (callback) => ((window as unknown as { frames_: number }).frames_++, request(callback));
	});
	await seed(page, { draft });
	await page.goto('/deguster/bouche');
	await expect(page.locator('[data-palate-shape]')).toBeVisible();
	const count = () => page.evaluate(() => (window as unknown as { frames_: number }).frames_);
	await expect
		.poll(async () => {
			const before = await count();
			await page.waitForTimeout(400);
			return (await count()) - before;
		}, { timeout: 8000 })
		.toBeLessThan(3);
});

test('modifier une fiche reprend les changements laissés en cours', async ({ page }) => {
	await seed(page, { notes: [note] });
	await page.goto('/collection/n1');
	await page.getByRole('button', { name: 'Modifier' }).click();
	await page.getByLabel('Commentaire').fill('À rouvrir.');
	await page.getByRole('link', { name: 'Finir plus tard' }).click();
	await page.goto('/collection/n1');
	await page.getByRole('button', { name: 'Modifier' }).click();
	await expect(page.getByLabel('Commentaire')).toHaveValue('À rouvrir.');
});

test('modifier une fiche garde sa date de dégustation', async ({ page }) => {
	await seed(page, { notes: [note] });
	await page.goto('/collection/n1');
	await page.getByRole('button', { name: 'Modifier' }).click();
	await save(page);
	await expect(page.getByText('2 mars').first()).toBeAttached();
});

test('stockage plein : la photo est sacrifiée, le reste est gardé et on le voit', async ({ page }) => {
	await seed(page, { draft });
	await limitStorage(page, 5000);
	await page.goto('/deguster/vin');
	await addPhoto(page);
	await expect(page.getByRole('alert')).toContainText('manque de place');
	await page.getByLabel('Commentaire').fill('Gardé.');
	await page.reload();
	await expect(page.getByLabel('Commentaire')).toHaveValue('Gardé.');
	await addPhoto(page);
	await expect(page.getByRole('img', { name: 'Ta bouteille' })).toBeVisible();
	await save(page);
	const warning = page.getByText('Fiche enregistrée sans sa photo');
	await expect(warning).toBeInViewport({ ratio: 1 });
	const [message, bar] = [await warning.boundingBox(), await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox()];
	expect(message!.y + message!.height).toBeLessThanOrEqual(bar!.y);
	expect((await stored(page, 'notebook'))[0].identity.comment).toBe('Gardé.');
});

test('la photo du brouillon ne prend pas la place de celle de la fiche', async ({ page }) => {
	await seed(page, { draft });
	await page.goto('/deguster/vin');
	await addPhoto(page);
	await expect(page.getByRole('img', { name: 'Ta bouteille' })).toBeVisible();
	const { length } = JSON.stringify(await stored(page, 'tasting-note-draft'));
	await limitStorage(page, Math.round(length * 1.5));
	await page.reload();
	await save(page);
	await expect(page).toHaveURL(/\/collection\/d1$/);
	expect((await stored(page, 'notebook'))[0].identity.photo).toContain('data:image');
});

test('deux onglets gardent chacun leur fiche', async ({ page, context }) => {
	await page.goto('/actus');
	const other = await context.newPage();
	await other.goto('./actus');
	for (const [tab, name] of [[page, 'Chinon'], [other, 'Morgon']] as const) {
		await tab.getByRole('button', { name: 'Ajouter' }).or(tab.getByRole('navigation').getByRole('button')).first().click();
		await tab.getByRole('link', { name: /Noter un vin/ }).click();
		const restart = tab.getByRole('button', { name: 'Vin rouge' });
		await restart.click();
		await tab.getByRole('link', { name: 'Étape 5, Mon avis' }).click();
		await tab.getByRole('radio', { name: '4 sur 5' }).check({ force: true });
		await choose(tab, 'Appellation', name);
		await save(tab);
		await expect(tab).toHaveURL(/\/collection\/.+/);
	}
	const names = (await stored(other, 'notebook')).map((saved: typeof note) => saved.identity.appellation);
	expect(names.toSorted()).toEqual(['Chinon', 'Morgon']);
});

test('enregistrer attend la photo en cours de traitement', async ({ page }) => {
	await page.addInitScript(() => {
		const decode = HTMLImageElement.prototype.decode;
		HTMLImageElement.prototype.decode = async function () {
			await new Promise((resolve) => setTimeout(resolve, 700));
			return decode.call(this);
		};
	});
	await seed(page, { draft });
	await page.goto('/deguster/vin');
	await addPhoto(page);
	await save(page);
	await expect(page).toHaveURL(/\/collection\/d1$/);
	expect((await stored(page, 'notebook'))[0].identity.photo).toContain('data:image');
});

test('la touche Entrée d’un champ n’enregistre pas la fiche', async ({ page }) => {
	await seed(page, { draft });
	await page.goto('/deguster/vin');
	await page.getByLabel('Domaine').press('Enter');
	await page.waitForTimeout(300);
	await expect(page).toHaveURL(/\/deguster\/vin$/);
	expect(await stored(page, 'notebook')).toBeNull();
});
