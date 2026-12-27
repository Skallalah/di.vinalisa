import { expect } from '@playwright/test';
import { test } from './app.ts';

test('sans carte graphique, la photo remplace le verre, sans réessayer à chaque écran', async ({ page }) => {
	await page.addInitScript(() => {
		let attempts = 0;
		const getContext = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
			if (args[0] === 'webgl2') Object.assign(window, { attempts: ++attempts });
			return Reflect.apply(getContext, this, args);
		} as typeof getContext;
		// Le nom que Chrome donne à son rendu logiciel.
		WebGL2RenderingContext.prototype.getParameter = () =>
			'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0)), SwiftShader driver)';
	});
	await page.goto('/deguster');
	await page.getByRole('button', { name: 'Vin blanc' }).click();
	await expect(page).toHaveURL(/\/deguster\/robe$/);
	await expect(page.locator('[data-renderer]')).toHaveAttribute('data-renderer', 'image');
	expect(await page.evaluate(() => (window as unknown as { attempts: number }).attempts)).toBe(1);
});
