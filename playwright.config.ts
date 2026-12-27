import { defineConfig, devices } from '@playwright/test';

// Deux versions de l'app peuvent être testées en même temps, chacune sur son port.
const port = Number(process.env.E2E_PORT ?? 4173);
// Chromium sans fenêtre dessine sans carte graphique par défaut.
const gpuArgs = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [];

/** Le site se teste comme il est publié : dans le dossier du dépôt, sur GitHub Pages. */
const base = '/di.vinalisa';

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	timeout: 20_000,
	expect: { timeout: 4_000 },
	reporter: 'line',
	retries: process.env.CI ? 2 : 0,
	use: { baseURL: `http://localhost:${port}${base}/`, locale: 'fr-FR', actionTimeout: 4_000 },
	projects: [
		{ name: 'iphone', use: { ...devices['iPhone 15'] } },
		{ name: 'android', use: { ...devices['Pixel 7'], launchOptions: { args: gpuArgs } } }
	],
	webServer: {
		command: `npm run build && npm run preview -- --port ${port} --strictPort`,
		url: `http://localhost:${port}${base}/`,
		env: { BASE_PATH: base },
		reuseExistingServer: false
	}
});
