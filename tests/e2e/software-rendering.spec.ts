import { chromium, expect, test } from '@playwright/test';

test('sans carte graphique, la photo remplace le verre', async ({ baseURL }, testInfo) => {
	test.skip(testInfo.project.name !== 'android', 'propre à Chromium');
	const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
	const page = await browser.newPage();
	await page.goto(`${baseURL}/deguster`);
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await expect(page.locator('[data-renderer]')).toHaveAttribute('data-renderer', 'image');
	await browser.close();
});
