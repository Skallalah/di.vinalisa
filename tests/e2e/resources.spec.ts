import { expect } from '@playwright/test';
import { test } from './app.ts';

test('chaque fiche s’ouvre depuis sa rubrique, sans source, ni citation, ni fiche suivante', async ({ page }) => {
	// Une vingtaine de pages à la suite : trois fois le délai habituel.
	test.slow();
	const errors: string[] = [];
	page.on('pageerror', ({ message }) => errors.push(message));
	for (const [title, count] of [['Apprendre', 11], ['Déguster', 4], ['Boire', 2], ['Fun Facts', 2]] as const) {
		await page.goto('/ressources');
		await page.getByRole('navigation', { name: 'Rubriques' }).getByRole('link', { name: title }).click();
		await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
		const closed = page.getByRole('main').getByRole('button', { expanded: false });
		while (await closed.count()) await closed.first().click();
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

test('Apprendre se lit en trois parties, sans lien vers les publications', async ({ page }) => {
	await page.goto('/ressources/rubrique/apprendre');
	await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(['Définir un vin', 'Produire un vin', 'Découvrir le vignoble français']);
	await expect(page.getByRole('link', { name: /publications/ })).toHaveCount(0);
});

test('les rubriques courtes remplissent l’écran de grands bandeaux dessinés', async ({ page }) => {
	for (const [slug, title, count] of [['deguster', 'Déguster', 4], ['boire', 'Boire', 2], ['fun-facts', 'Fun Facts', 2]] as const) {
		await page.goto(`/ressources/rubrique/${slug}`);
		const bands = page.getByRole('list', { name: title }).getByRole('link');
		await expect(bands).toHaveCount(count);
		await expect(bands.locator('[data-drawing]')).toHaveCount(count);
		const last = (await bands.last().boundingBox())!;
		const bar = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!;
		expect(Math.abs(last.y + last.height - bar.y), slug).toBeLessThan(3);
	}
});

test('les titres des rubriques se tiennent au milieu de leur bandeau', async ({ page }) => {
	const middle = ({ y, height }: { y: number; height: number }) => y + height / 2;
	for (const [slug, title] of [['deguster', 'Déguster'], ['boire', 'Boire'], ['fun-facts', 'Fun Facts']] as const) {
		await page.goto(`/ressources/rubrique/${slug}`);
		const bands = page.getByRole('list', { name: title }).getByRole('link');
		for (const band of await bands.all()) {
			expect(Math.abs(middle((await band.locator('.words').boundingBox())!) - middle((await band.boundingBox())!)), slug).toBeLessThan(3);
		}
		const heading = page.getByRole('heading', { level: 1 });
		await heading.evaluate((node) => Promise.all(node.parentElement!.getAnimations().map(({ finished }) => finished)));
		const top = (await bands.first().boundingBox())!.y;
		expect(Math.abs(middle((await heading.boundingBox())!) - (top + 10) / 2), slug).toBeLessThan(5);
	}
	await page.goto('/ressources/quiz');
	const back = (await page.getByRole('link', { name: 'Retour aux ressources' }).boundingBox())!;
	const heading = page.getByRole('heading', { level: 1 });
	await heading.evaluate((node) => Promise.all(node.parentElement!.getAnimations().map(({ finished }) => finished)));
	expect(Math.abs(middle(back) - middle((await heading.boundingBox())!))).toBeLessThan(3);
});

test('le mot d’une définition garde la même place et reste grand', async ({ page }) => {
	const lefts: number[] = [];
	for (const slug of ['cepage', 'aoc', 'vinification']) {
		await page.goto(`/ressources/${slug}`);
		const word = page.getByRole('heading', { level: 1 });
		lefts.push(Math.round((await word.boundingBox())!.x));
		expect(await word.evaluate((node) => parseFloat(getComputedStyle(node).fontSize)), slug).toBeGreaterThan(24);
		expect(await word.evaluate((node) => node.scrollWidth <= node.clientWidth + 1 && node.getBoundingClientRect().right <= innerWidth), slug).toBe(true);
	}
	expect(new Set(lefts).size).toBe(1);
});

test('les six rubriques tiennent sur un seul écran', async ({ page }) => {
	await page.goto('/ressources');
	const gazette = (await page.getByRole('link', { name: /^La Gazette/ }).boundingBox())!;
	const bar = (await page.getByRole('navigation', { name: 'Navigation principale' }).boundingBox())!;
	expect(gazette.y + gazette.height).toBeLessThanOrEqual(bar.y);
});

test('toucher une région approche la carte du cépage et donne sa part, ses sols et ses arômes', async ({ page }) => {
	await page.goto('/ressources/cepages');
	await page.getByRole('button', { name: 'Raisins blancs' }).click();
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

test('au sommaire, chaque titre est du côté le plus haut de son bandeau, sans image ni sous-titre', async ({ page }) => {
	await page.goto('/ressources');
	const middle = page.viewportSize()!.width / 2;
	for (const [title, side] of [['Apprendre', 'right'], ['Déguster', 'left'], ['Boire', 'right'], ['Fun Facts', 'left'], ['Quiz', 'right']] as const) {
		const band = page.getByRole('navigation', { name: 'Rubriques' }).getByRole('link', { name: title, exact: true });
		await expect(band).toHaveText(title);
		await expect(band.locator('img')).toHaveCount(0);
		const box = (await band.locator('strong').boundingBox())!;
		expect(side === 'right' ? box.x : middle - box.x - box.width, title).toBeGreaterThan(side === 'right' ? middle * 0.8 : -middle * 0.2);
	}
	const [header, title] = [(await page.locator('main header').boundingBox())!, (await page.getByRole('heading', { level: 1 }).boundingBox())!];
	expect(Math.abs(title.y + title.height / 2 - (header.y + header.height / 2))).toBeLessThan(8);
});

test('les fiches de Déguster partagent le choix rouge ou blanc', async ({ page }) => {
	await page.goto('/ressources/rubrique/deguster');
	await expect(page.getByRole('list', { name: 'Déguster' }).getByRole('link')).toHaveText(['Observer la robe', 'Goûter le vin', 'Sentir les arômes', 'Les cépages']);
	await page.getByRole('link', { name: 'Observer la robe' }).click();
	await page.getByRole('button', { name: 'Vins blancs' }).click();
	await page.getByRole('link', { name: 'Retour à Déguster' }).click();
	await page.getByRole('link', { name: 'Sentir les arômes' }).click();
	await expect(page.getByRole('button', { name: 'Vins blancs' })).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('list', { name: 'Fruits' })).toContainText('Citron');
	await page.getByRole('button', { name: 'Vins rouges' }).click();
	await expect(page.getByRole('list', { name: 'Fruits' })).toContainText('Cerise');
	await expect(page.getByRole('list', { name: 'Animal' })).toContainText('Cuir');
});

test('la robe se découvre en changeant le verre', async ({ page }) => {
	await page.goto('/ressources/observer-la-robe');
	await expect(page.getByRole('heading', { level: 2 })).toHaveText(['La couleur', 'La limpidité', 'Les larmes']);
	await page.getByRole('group', { name: 'Teinte du vin' }).getByText('Rubis').click();
	await expect(page.getByRole('heading', { level: 3 })).toHaveText(/Rubis, 8 à 15 ans/);
	await expect(page.getByText('Beaujolais (Gamay)')).toBeVisible();
	await page.getByRole('button', { name: 'Vins blancs' }).click();
	await page.getByRole('group', { name: 'Teinte du vin' }).getByText('Ambré').click();
	await expect(page.getByText('Vin jaune du Jura')).toBeVisible();
	const cloudy = page.getByRole('button', { name: /^Trouble/ });
	await cloudy.click();
	await expect(cloudy).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('group', { name: 'Les larmes' })).toContainText('Riche en alcool ou en sucre');
});

test('toucher une sensation donne sa définition et ses mots', async ({ page }) => {
	await page.goto('/ressources/gouter-le-vin');
	const words = page.getByRole('group', { name: 'Sensations' });
	await words.getByRole('button', { name: /^Tanins/ }).click();
	await expect(page.getByText('Ils assèchent la langue')).toBeVisible();
	const scale = page.getByRole('slider', { name: 'Tanins, de souples à marqués' });
	await expect(scale).toHaveValue('4');
	await scale.fill('2');
	await expect(words.getByRole('button', { name: 'Tanins : 2 sur 5' })).toBeVisible();
	// Un blanc n'a pas de tanins.
	await page.getByRole('button', { name: 'Vins blancs' }).click();
	await expect(words.getByRole('button')).toHaveCount(4);
	await expect(page.getByRole('slider', { name: 'Corps, de léger à puissant' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Sa structure', 'Sa longueur']);
});

test('sur la vigne, seuls les cépages dont la fiche est prête sont en couleur', async ({ page }) => {
	await page.goto('/ressources/cepages');
	const reds = page.getByRole('list', { name: 'Raisins noirs' }).getByRole('link');
	await expect(reds.first()).toHaveAccessibleName('Pinot noir, fiche prête');
	await expect(reds.and(page.locator('[data-lit="true"]'))).toHaveCount(1);
	const boxes = await reds.evaluateAll((all) => all.slice(0, 4).map((link) => link.getBoundingClientRect().x));
	expect(boxes[0]).toBe(boxes[2]);
	expect(boxes[1]).toBeGreaterThan(boxes[0]);
});

test('chaque partie d’Apprendre s’ouvre au toucher, et le reste au retour', async ({ page }) => {
	await page.goto('/ressources/rubrique/apprendre');
	const define = page.getByRole('button', { name: 'Définir un vin' });
	await expect(define).toHaveAttribute('aria-expanded', 'false');
	await expect(page.getByText('Les infos sur l’étiquette')).toHaveCount(0);
	await define.click();
	await expect(page.getByRole('list', { name: 'Définir un vin' }).getByRole('link')).toHaveCount(7);
	await page.getByRole('link', { name: /^Le bouchon/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Le bouchon' })).toBeVisible();
	await page.getByRole('link', { name: 'Retour à Apprendre' }).click();
	await expect(define).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByRole('button', { name: 'Découvrir le vignoble français' })).toHaveAttribute('aria-expanded', 'false');
});

test('les six définitions gardent leur dessin et leur encadré à la même place', async ({ page }) => {
	const places = [];
	for (const sheet of ['cepage', 'region-viticole', 'domaine', 'aoc', 'cru', 'vinification']) {
		await page.goto(`/ressources/${sheet}`);
		const box = (await page.locator('blockquote').boundingBox())!;
		const picture = (await page.locator('main header i[data-drawing]').boundingBox())!;
		places.push([box.y, box.height, picture.x, picture.width].map(Math.round));
	}
	for (const place of places) expect(place).toEqual(places[0]);
});

test('une définition se lit page par page', async ({ page }) => {
	await page.goto('/ressources/cepage');
	const marks = page.getByRole('navigation', { name: 'Pages' }).getByRole('button');
	await expect(marks).toHaveCount(3);
	await marks.last().click();
	await expect(marks.last()).toHaveAttribute('aria-current', 'step');
	await expect(page.getByRole('heading', { name: /Caractéristiques/ })).toBeInViewport();
	await expect.poll(async () => Math.round((await page.locator('[data-page]').last().boundingBox())!.y)).toBe(0);
	// L'aimant ne survit pas à la page : ailleurs, on défile librement.
	await page.getByRole('link', { name: 'Retour à Apprendre' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Apprendre' })).toBeVisible();
	await expect(page.locator('html')).not.toHaveClass(/paged/);
});

test('une page plus haute que l’écran se lit jusqu’en bas', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 600 });
	await page.goto('/ressources/cepage');
	const text = page.locator('[data-page]').nth(1);
	const height = await text.evaluate((node) => node.getBoundingClientRect().height);
	expect(height).toBeGreaterThan(600);
	await text.evaluate((node) => scrollTo({ top: scrollY + node.getBoundingClientRect().bottom - innerHeight + 66, behavior: 'instant' }));
	await page.waitForTimeout(700);
	await expect(page.getByText(/justement le cépage/)).toBeInViewport();
});

test('la fiche AOC reprend les trois infographies, dans l’ordre', async ({ page }) => {
	await page.goto('/ressources/aoc');
	const main = page.getByRole('main');
	await expect(main.getByRole('heading', { level: 2 })).toHaveText([/Le système\s*des AOC/, /Les critères\s*des AOC/, /La hiérarchie\s*des AOC/]);
	const levels = main.getByRole('group', { name: 'Hiérarchie des AOC' });
	await levels.getByRole('button', { name: 'AOC en crus' }).click();
	await expect(main.getByText('« Chablis Premier Cru »')).toBeVisible();
	await levels.getByRole('button', { name: 'AOC régionales' }).click();
	for (const text of ['1935', 'Joseph Capus', 'Président de l’INAO', 'cahier des charges', 'Richesse minimale et maximale des raisins', 'Autres produits concernés', 'vins en AOC', 'AOC régionales'])
		await expect(main.getByText(text).first(), text).toBeAttached();
});

test('une définition se lit sans quitter les ressources', async ({ page }) => {
	for (const sheet of ['cepage', 'region-viticole', 'domaine', 'aoc', 'cru', 'vinification']) {
		await page.goto(`/ressources/${sheet}`);
		await expect(page.getByRole('main').getByRole('link')).toHaveCount(1);
	}
});

test('la vinification se choisit par la couleur du vin', async ({ page }) => {
	await page.goto('/ressources/vinification');
	const steps = page.getByRole('list', { name: 'Étapes' });
	await expect(steps.getByRole('heading', { name: 'Foulage' })).toBeAttached();
	await expect(steps.getByRole('heading', { name: 'Mise en bouteille' })).toBeAttached();
	// Le doigt touche le rond ; le bouton radio, lui, n'est là que pour le clavier et la voix.
	await page.getByRole('group', { name: 'Couleur du vin' }).getByText('Blanc').click();
	await expect(page.getByRole('radio', { name: 'Blanc' })).toBeChecked();
	await expect(steps.getByRole('heading', { name: 'Pressurage rapide' })).toBeAttached();
	await expect(steps.getByRole('heading', { name: 'Foulage' })).toHaveCount(0);
	await page.getByRole('radio', { name: 'Blanc' }).press('ArrowRight');
	await expect(page.getByRole('radio', { name: 'Rosé' })).toBeChecked();
	await expect(steps).toContainText('Rosé de saignée');
});

test('la cave suit l’étape lue, et changer de couleur garde l’étape', async ({ page }) => {
	await page.goto('/ressources/vinification');
	const scene = page.locator('[data-scene]');
	const steps = page.getByRole('list', { name: 'Étapes' }).locator('[data-page]');
	await expect(steps).toHaveCount(7);
	const path = page.getByRole('list', { name: 'Parcours de la vinification' }).getByRole('button');
	await expect(path).toHaveCount(7);
	await page.getByRole('button', { name: 'Page 2 sur 8' }).click();
	await path.nth(2).click();
	await expect(path.nth(2)).toHaveAccessibleName('Étape 3 : Cuvaison');
	await expect(path.nth(2)).toHaveAttribute('aria-current', 'step');
	// Le parcours remplace les ronds de droite, et l'étape se lit au-dessus de la cave.
	await expect(page.getByRole('navigation', { name: 'Pages' })).toBeHidden();
	await expect.poll(async () => {
		const text = (await steps.nth(2).getByText('Pigeage ou remontage').boundingBox())!;
		// Le dessin tient dans la largeur : sur un écran haut, il commence plus bas que le haut de la cave.
		const cave = (await scene.boundingBox())!;
		return text.y + text.height <= cave.y + Math.max(24, cave.height - cave.width * 0.85);
	}).toBe(true);
	await expect(page.getByText(/^Étape \d sur/)).toHaveCount(0);
	await expect(scene).toHaveAttribute('data-scene', 'macerate');
	await expect(steps.nth(2)).toHaveCSS('opacity', '1');
	await expect(steps.nth(3)).toHaveCSS('opacity', '0');
	await page.getByRole('group', { name: 'Couleur du vin' }).getByText('Blanc').click();
	await expect(scene).toHaveAttribute('data-scene', 'settle');
	await expect(steps.nth(2)).toContainText('Débourbage');
	await page.getByRole('group', { name: 'Couleur du vin' }).getByText('Rosé').click();
	await expect(scene).toHaveAttribute('data-scene', 'press');
	await page.getByRole('button', { name: /^Rosé de saignée/ }).click();
	await expect(scene).toHaveAttribute('data-scene', 'steep');
});

test('la cave se dessine à la définition de l’écran et bouge, sauf si on ne le veut pas', async ({ page }) => {
	const cave = page.locator('[data-scene] canvas');
	const picture = () => cave.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
	const isMoving = async () => {
		const before = await picture();
		await page.waitForTimeout(400);
		return before !== (await picture());
	};
	await page.goto('/ressources/vinification');
	await expect.poll(() => cave.evaluate((canvas: HTMLCanvasElement) => Math.abs(canvas.width - canvas.clientWidth * Math.min(3, devicePixelRatio)) <= 3)).toBe(true);
	await expect.poll(isMoving).toBe(true);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.reload();
	await expect(cave).toBeVisible();
	await expect.poll(isMoving).toBe(false);
});

test('chaque anecdote a son portrait gravé', async ({ page }) => {
	await page.goto('/ressources/anecdotes');
	const portraits = page.locator('main article img');
	await expect(portraits).toHaveCount(5);
	await expect.poll(() => portraits.evaluateAll((all) => all.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
});

test('les Fun Facts se lisent une page à la fois', async ({ page }) => {
	for (const [sheet, count] of [['anecdotes', 5], ['savoirs-inutiles', 4]] as const) {
		await page.goto(`/ressources/${sheet}`);
		const marks = page.getByRole('navigation', { name: 'Pages' }).getByRole('button');
		await expect(marks).toHaveCount(count);
		await marks.nth(1).click();
		await expect.poll(async () => Math.round((await page.locator('[data-page]').nth(1).boundingBox())!.y)).toBe(0);
	}
});

test('le bandeau de la Gazette est noir, sans photo, avec son logo au milieu', async ({ page }) => {
	await page.goto('/ressources');
	const band = page.getByRole('link', { name: /^La Gazette/ });
	await expect(band).toHaveCSS('background-color', 'rgb(0, 0, 0)');
	await expect(band.locator('img')).toHaveCount(0);
	const [frame, logo] = [(await band.boundingBox())!, (await band.locator('.logo').boundingBox())!];
	expect(Math.abs(frame.x + frame.width / 2 - (logo.x + logo.width / 2))).toBeLessThan(2);
	// Entier entre le bord incliné et le bouton « + », même sur un petit téléphone.
	const add = (await page.getByRole('button', { name: 'Ajouter' }).boundingBox())!;
	expect(logo.y).toBeGreaterThan(frame.y);
	expect(logo.y + logo.height).toBeLessThanOrEqual(add.y);
	expect(logo.width).toBeLessThan(frame.width * 0.6);
	await expect(page.getByRole('main').locator('header')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
});

test('le quiz se compose, se joue jusqu’au score, et nourrit la progression', async ({ page }) => {
	await page.goto('/ressources/quiz/progression');
	await expect(page.getByText(/après ton premier quiz/)).toBeVisible();
	await page.getByRole('link', { name: 'Choisir un quiz' }).click();
	await expect(page.getByRole('button', { name: 'Tout mélanger' })).toBeVisible();
	await page.getByRole('button', { name: /^Les régions/ }).click();
	await page.getByRole('button', { name: 'Lancer le quiz' }).click();
	let mistakes = 0;
	for (let i = 1; i <= 5; i++) {
		await expect(page.getByText(`Question ${i} sur 5`)).toBeVisible();
		const options = page.getByRole('main').getByRole('listitem').getByRole('button');
		await expect(options).toHaveCount(4);
		await options.first().click();
		await options.last().click({ force: true });
		const wrong = (await page.getByText('Bien vu').count()) ? 0 : 1;
		await expect(page.locator('.wrong')).toHaveCount(wrong);
		mistakes += wrong;
		await page.getByRole('button', { name: i === 5 ? 'Voir mon score' : 'Suivante' }).click();
	}
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(new RegExp(`^${5 - mistakes}\\s*sur 5$`));
	await page.getByRole('link', { name: 'Voir ma progression' }).click();
	await expect(page.getByText(`${5 - mistakes} sur 5`).first()).toBeVisible();
	await expect(page.getByText('Pas encore joué')).toHaveCount(3);
	// Les réponses survivent à la fermeture de l'app.
	await page.reload();
	await expect(page.getByRole('listitem').filter({ hasText: '/5' })).toHaveCount(1);
	await expect(page.getByRole('link', { name: 'Rejouer mes erreurs' })).toHaveCount(mistakes ? 1 : 0);
});

test('rejouer ses erreurs ne repose que les questions ratées', async ({ page }) => {
	await page.goto('/ressources/quiz/partie?themes=markers&n=1');
	const options = page.getByRole('main').getByRole('listitem').getByRole('button');
	// Une seule question par partie : on recommence jusqu'à se tromper.
	for (;;) {
		await options.first().click();
		if (await page.locator('.wrong').count()) break;
		await page.getByRole('button', { name: 'Voir mon score' }).click();
		await page.getByRole('button', { name: 'Rejouer' }).click();
	}
	const missed = await page.getByRole('heading', { level: 1 }).textContent();
	await page.goto('/ressources/quiz/progression');
	await page.getByRole('link', { name: 'Rejouer mes erreurs' }).click();
	await expect(page.getByText('Question 1 sur 1')).toBeVisible();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(missed!);
});

test('chaque thème de quiz tient sur l’écran, réponses comprises', async ({ page }) => {
	// Des dizaines de questions à la suite : trois fois le délai habituel.
	test.slow();
	const bar = page.getByRole('navigation', { name: 'Navigation principale' });
	for (const theme of ['bottles', 'regions', 'markers', 'resources']) {
		await page.goto(`/ressources/quiz/partie?themes=${theme}&n=20`);
		// Un thème peut compter moins de vingt questions : le compteur le dit dès la première.
		const count = Number((await page.getByText(/^Question 1 sur/).textContent())!.split(' ').at(-1));
		expect(count, theme).toBeGreaterThanOrEqual(10);
		for (let i = 0; i < count; i++) {
			const options = page.getByRole('main').getByRole('listitem').getByRole('button');
			await options.first().click();
			const next = page.getByRole('button', { name: /^(Suivante|Voir mon score)$/ });
			const [box, limit] = [(await next.boundingBox())!, (await bar.boundingBox())!];
			expect(box.y + box.height, `${theme} : ${await page.getByRole('heading', { level: 1 }).textContent()}`).toBeLessThanOrEqual(limit.y + 1);
			await next.click();
		}
	}
});

test('les piles de la Gazette s’ouvrent au toucher et le restent au retour', async ({ page }) => {
	await page.goto('/ressources/gazette');
	await expect(page.getByRole('heading', { level: 1 })).toContainText(/La Gazette/i);
	await expect(page.getByText(/concept/i)).toHaveCount(0);
	const pile = page.getByRole('button', { name: /^Carnets de dégustation/ });
	await expect(pile).toHaveAttribute('aria-expanded', 'false');
	const covers = page.getByRole('main').locator('ul[aria-label="Carnets de dégustation"]');
	await expect(covers).toHaveJSProperty('inert', true);
	await page.locator('.whole').first().click();
	await expect(pile).toHaveAttribute('aria-expanded', 'true');
	await expect(covers).toHaveJSProperty('inert', false);
	await expect(page.getByRole('link', { name: /Carnet de dégustation numéro/ })).toHaveCount(3);
	await page.getByRole('link', { name: /numéro 3, Décembre 2026/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Dégustation n° 3' })).toBeVisible();
	await page.goBack();
	await expect(pile).toHaveAttribute('aria-expanded', 'true');
	await page.getByRole('button', { name: /^Numéros de la Gazette/ }).click();
	await page.getByRole('link', { name: /La Gazette numéro 2/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Les régions viticoles' })).toBeVisible();
	await expect(page.getByRole('list', { name: 'La reco du rat' }).getByRole('listitem').first()).toBeAttached();
});

test('un carnet donne les participants, le classement, les bouteilles puis toutes les photos', async ({ page }) => {
	for (const [number, best, photos] of [[1, 'Mes préférées', 7], [2, 'Le classement', 2], [3, 'Le classement', 7]] as const) {
		await page.goto(`/ressources/gazette/${number}`);
		await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('Participants');
		await expect(page.getByRole('list', { name: best })).toBeVisible();
		await expect(page.getByRole('heading', { level: 2 }).last()).toHaveText('Galerie');
		const gallery = page.getByRole('list', { name: 'Photos de la dégustation' });
		await expect(gallery.getByRole('img')).toHaveCount(photos);
		await gallery.scrollIntoViewIfNeeded();
		await gallery.evaluate((row) => row.scrollTo({ left: row.scrollWidth, behavior: 'instant' }));
		await expect(gallery.getByRole('img').last()).toBeInViewport({ ratio: 0.5 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	}
	await page.getByRole('link', { name: 'Voir la fiche de Arbois' }).click();
	await expect(page).toHaveURL(/\/collection\/arbois$/);
});

test('un participant qui a son compte sur ce téléphone mène à son profil', async ({ page }) => {
	await page.goto('/ressources/gazette/2');
	const guests = page.locator('.guests');
	await expect(guests.getByRole('link')).toHaveCount(0);
	await page.addInitScript(() => {
		localStorage.setItem('divinalisa.session.v1', 'member');
		localStorage.setItem('divinalisa.profile.v1', JSON.stringify({ name: 'Lenny Test' }));
	});
	await page.reload();
	await expect(guests.getByRole('link')).toHaveText(['Lenny']);
	await expect(guests.getByRole('link')).toHaveAttribute('href', '/di.vinalisa/compte');
});

test('les bouteilles recommandées se rangent en quatre onglets, avec leurs faits et leur région', async ({ page }) => {
	await page.goto('/ressources/trouver-une-bouteille');
	const tabs = page.getByRole('group', { name: 'Budget' }).getByRole('button');
	await expect(tabs).toHaveCount(4);
	await expect(page.getByRole('button', { name: 'Moins de 10' })).toHaveAttribute('aria-pressed', 'true');
	const cards = page.getByRole('list', { name: 'Moins de 10' }).getByRole('listitem');
	await expect(cards).toHaveCount(5);
	await expect(cards.first().locator('dt')).toHaveText(['Cépages', 'Domaine', 'Région', 'Prix']);
	await expect(page.getByRole('heading', { level: 1, name: 'Trouver une bouteille' })).toBeInViewport({ ratio: 1 });
	await expect(cards.first().locator('svg[data-region="Rhône"]')).toBeVisible();
	await expect(page.getByText('Emma')).toHaveCount(0);
	// Une bouteille à la fois : la barre et les ronds, sous elle, mènent aux autres. Aucune flèche.
	const dots = page.getByRole('navigation', { name: 'Bouteilles' });
	await expect(dots.locator('svg')).toHaveCount(0);
	const card = (await cards.first().boundingBox())!;
	const place = (await dots.getByRole('button').first().boundingBox())!;
	const add = (await page.getByRole('button', { name: 'Ajouter' }).boundingBox())!;
	expect(place.y).toBeGreaterThanOrEqual(card.y + card.height - 23);
	expect(place.y + place.height).toBeLessThanOrEqual(add.y + 2);
	const row = (await dots.boundingBox())!;
	expect(Math.abs(row.x + row.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(2);
	// Ce qu'on ne sait pas ne se montre pas, et tout tient sur un écran.
	await expect(cards.getByText('Pas de donnée à date')).toHaveCount(0);
	expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
	await dots.getByRole('button', { name: 'Bouteille 2 sur 5' }).click();
	await expect(cards.nth(1).getByRole('heading')).toBeInViewport({ ratio: 0.9 });
	await page.getByRole('button', { name: 'Plus de 100' }).click();
	await expect(page.getByText('Pas de donnée à date')).toBeVisible();
	await page.getByRole('button', { name: 'De 10 à 20' }).click();
	await page.getByRole('link', { name: /Rasteau/ }).click();
	await expect(page).toHaveURL(/\/collection\/rasteau/);
});

test('un lieu s’ouvre depuis la carte comme depuis la liste', async ({ page }) => {
	await page.goto('/ressources/julhes-saint-martin');
	await expect(page).toHaveURL(/\/ressources\/nouveaux-lieux$/);
	const map = page.getByRole('region', { name: 'Carte des lieux' });
	// Les types de lieu se choisissent par leur dessin.
	const kinds = page.getByRole('group', { name: 'Type de lieu' });
	await expect(kinds.locator('[data-drawing]')).toHaveCount(2);
	await expect(kinds).toHaveText('');
	await map.getByRole('button', { name: 'Julhès Saint-Martin' }).click();
	const sheet = page.getByRole('dialog', { name: 'Julhès Saint-Martin' });
	await expect(sheet).toContainText('59 rue du Faubourg Saint-Martin');
	await expect(sheet).toContainText('Horaires');
	await expect(sheet.getByRole('link', { name: 'Y aller' })).toHaveAttribute('href', /google\.com\/maps/);
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
	await page.getByRole('button', { name: 'Toute la France' }).click();
	await expect(page.getByRole('button', { name: 'Toute la France' })).toHaveCount(0);
	await page.getByRole('list', { name: 'Cavistes' }).getByRole('button').click();
	await expect(sheet).toBeVisible();
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: 'Bars à vin' }).click();
	await expect(page.getByText('Pas de donnée à date')).toBeVisible();
	await expect(map.getByRole('button', { name: 'Julhès Saint-Martin' })).toHaveCount(0);
});

test('sans internet, la carte le dit et les adresses restent', async ({ page }) => {
	await page.route('https://tiles.openfreemap.org/**', (route) => route.abort());
	await page.goto('/ressources/nouveaux-lieux');
	await expect(page.getByText(/La carte a besoin d’internet/)).toBeVisible();
	await expect(page.getByRole('list', { name: 'Cavistes' }).getByRole('button')).toBeVisible();
});

test('la bouteille du quiz se tient au centre de l’écran', async ({ page }) => {
	await page.goto('/ressources/quiz/partie?themes=bottles');
	const image = page.locator('[data-bottle] img').first();
	await image.evaluate((node: HTMLImageElement) => node.decode());
	await page.waitForTimeout(900);
	const box = (await image.boundingBox())!;
	expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(4);
});
