import { test as base } from '@playwright/test';

/**
 * Les tests nomment les pages comme l'app (`/compte`) ; elles s'ouvrent dans le dossier où le site est publié.
 * `isNewcomer` : la personne arrive pour la première fois, devant le portail. Sinon, elle l'a déjà passé.
 */
export const test = base.extend<{ isNewcomer: boolean }>({
	isNewcomer: [false, { option: true }],
	page: async ({ page, isNewcomer }, use) => {
		if (!isNewcomer) await page.addInitScript(() => localStorage.setItem('divinalisa.session.v1', 'guest'));
		// Le fond de carte vient d'un service extérieur : les tests s'en passent.
		await page.route('https://tiles.openfreemap.org/planet', (route) =>
			route.fulfill({
				headers: { 'access-control-allow-origin': '*' },
				json: { tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/none/{z}/{x}/{y}.pbf'], minzoom: 22, maxzoom: 22 }
			})
		);
		const open = page.goto.bind(page);
		page.goto = (path, options) => open(path.replace(/^\//, './'), options);
		await use(page);
	}
});
