import type { Page } from '@playwright/test';

/** Choisit dans un panneau de l'étiquette, en écrivant ce qui n'y est pas proposé. */
export async function choose(page: Page, field: string, ...options: string[]) {
	await page.getByRole('button', { name: field, exact: true }).click();
	const sheet = page.getByRole('dialog');
	for (const option of options) {
		await sheet.getByRole('searchbox').fill(option);
		await sheet.getByRole('searchbox').press('Enter');
	}
	const done = sheet.getByRole('button', { name: 'Terminé' });
	if (await done.isVisible()) await done.click();
}
