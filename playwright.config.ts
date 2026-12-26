import { defineConfig, devices } from '@playwright/test';

const port = 4173;

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	timeout: 20_000,
	expect: { timeout: 4_000 },
	reporter: 'line',
	use: { baseURL: `http://localhost:${port}`, locale: 'fr-FR', actionTimeout: 4_000 },
	projects: [
		{ name: 'iphone', use: { ...devices['iPhone 15'] } },
		{ name: 'android', use: { ...devices['Pixel 7'] } }
	],
	webServer: {
		command: `npm run build && npm run preview -- --port ${port} --strictPort`,
		port,
		reuseExistingServer: false
	}
});
