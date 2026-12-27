import { expect } from '@playwright/test';
import { test } from './app.ts';

/** GitHub Pages sert le site dans un dossier : un lien ou une image qui l'oublie tombe dans le vide. */
const pages = [
	'/actus', '/actus/soiree-loire', '/collection', '/collection/arbois', '/regions', '/regions/loire', '/regions/loire/touraine', '/regions/loire/touraine/cheverny', '/regions/loire/aoc/cremant-de-loire', '/ressources', '/ressources/quiz', '/ressources/quiz/partie', '/ressources/quiz/progression',
	'/ressources/rubrique/apprendre', '/ressources/rubrique/deguster', '/ressources/rubrique/boire', '/ressources/gazette', '/ressources/gazette/3', '/ressources/gazette/numero/2',
	'/ressources/bouteille', '/ressources/anecdotes', '/ressources/savoirs-inutiles', '/ressources/trouver-une-bouteille', '/ressources/nouveaux-lieux',
	'/ressources/cepages', '/ressources/cepages/chardonnay', '/compte', '/compte/niveau', '/compte/capsules', '/compte/degustations', '/compte/amis',
	'/compte/amis/hugo-t', '/bienvenue/amis', '/ressources/cepage', '/ressources/vinification', '/ressources/observer-la-robe', '/deguster', '/soiree/organiser', '/soiree/rejoindre'
];

for (const path of pages) {
	test(`${path} : chaque lien et chaque image restent dans le site`, async ({ page, baseURL }) => {
		const folder = new URL(baseURL!).pathname;
		const lost: string[] = [];
		page.on('request', (request) => {
			const { origin, pathname } = new URL(request.url());
			if (origin === new URL(baseURL!).origin && !pathname.startsWith(folder)) lost.push(pathname);
		});
		page.on('response', (response) => {
			if (response.status() >= 400) lost.push(response.url());
		});
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const links = await page.locator('a[href]').evaluateAll((all) =>
			all.map((a) => a as HTMLAnchorElement).filter((a) => a.origin === location.origin).map((a) => a.pathname)
		);
		expect(links.length).toBeGreaterThan(0);
		expect([...lost, ...links.filter((link) => !link.startsWith(folder))]).toEqual([]);
	});
}
