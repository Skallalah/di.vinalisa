import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	// Construire pour les tests ne doit pas recharger la page en cours de travail.
	server: { watch: { ignored: ['**/build/**', '**/test-results/**'] } },
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: 'index.html' }),
			// GitHub Pages sert le site dans un dossier au nom du dépôt.
			paths: { base: process.env.BASE_PATH === '/di.vinalisa' ? '/di.vinalisa' : '' }
		})
	],
	test: { include: ['src/**/*.test.ts'] }
});
