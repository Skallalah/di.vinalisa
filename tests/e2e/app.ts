import { test as base } from '@playwright/test';

/** Les tests nomment les pages comme l'app (`/compte`) ; elles s'ouvrent dans le dossier où le site est publié. */
export const test = base.extend({
	page: async ({ page }, use) => {
		const open = page.goto.bind(page);
		page.goto = (path, options) => open(path.replace(/^\//, './'), options);
		await use(page);
	}
});
