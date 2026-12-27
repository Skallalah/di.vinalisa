import { test as base } from '@playwright/test';

/**
 * Les tests nomment les pages comme l'app (`/compte`) ; elles s'ouvrent dans le dossier où le site est publié.
 * `isNewcomer` : la personne arrive pour la première fois, devant le portail. Sinon, elle l'a déjà passé.
 */
export const test = base.extend<{ isNewcomer: boolean }>({
	isNewcomer: [false, { option: true }],
	page: async ({ page, isNewcomer }, use) => {
		if (!isNewcomer) await page.addInitScript(() => localStorage.setItem('divinalisa.session.v1', 'guest'));
		const open = page.goto.bind(page);
		page.goto = (path, options) => open(path.replace(/^\//, './'), options);
		await use(page);
	}
});
