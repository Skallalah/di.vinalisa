import { expect, type Page } from '@playwright/test';
import { test } from './app.ts';
import { demoGuests, demoHost, demoName, demoWines } from '../../src/lib/domain/demo-evening.ts';
import {
	createEvening, meId, startTasting, submit, type Evening, type EveningRole
} from '../../src/lib/domain/evening.ts';
import { nextSimulatedStep } from '../../src/lib/domain/evening-simulation.ts';

const run = (evening: Evening) => {
	for (let step = nextSimulatedStep(evening); step; step = nextSimulatedStep(evening)) evening = step.apply(evening);
	return evening;
};
/** Une soirée d'un seul vin, juste avant que je déguste. */
function oneWineEvening(role: EveningRole = 'guest') {
	const evening = createEvening({
		id: 'e1', role, name: demoName, code: 'VIGNE', host: demoHost, startedAt: '2026-12-26T12:00:00.000Z',
		wines: demoWines.slice(0, 1), expected: demoGuests
	});
	return run(startTasting(run(evening)));
}
async function resume(page: Page, evening: Evening, path = '/soiree') {
	await page.addInitScript((content) => {
		if (!localStorage.getItem('seeded')) localStorage.setItem('divinalisa.evening.v1', content);
		localStorage.setItem('seeded', '1');
	}, JSON.stringify(evening));
	await page.goto(path);
}
const answer = { guess: { region: 'Loire', grape: 'Chenin blanc', vintage: 2022 }, rating: 4 as const };

test('rejoindre par le code mène à la salle, puis à la première bouteille masquée', async ({ page }) => {
	await page.goto('/soiree/rejoindre');
	await page.getByLabel('Code de la soirée').fill('ABCDE');
	await expect(page.getByRole('alert')).toContainText('Aucune soirée avec ce code');
	await page.getByLabel('Code de la soirée').fill('vigne');
	await expect(page).toHaveURL(/\/soiree$/);
	await expect(page.getByRole('list', { name: 'Autour de la table' })).toContainText('Toi');
	await expect(page.getByRole('link', { name: 'Déguster à l’aveugle' })).toBeVisible({ timeout: 14_000 });
	await expect(page.getByRole('img', { name: 'Bouteille masquée' })).toBeVisible();
});

test('le QR code simulé fait entrer dans la soirée', async ({ page }) => {
	await page.goto('/soiree/rejoindre');
	await page.getByRole('button', { name: 'Scanner le QR code' }).click();
	await expect(page).toHaveURL(/\/soiree$/, { timeout: 8_000 });
});

test('la fiche à l’aveugle, les paris, la révélation, le bilan et la collection', async ({ page }) => {
	await resume(page, oneWineEvening());
	await page.getByRole('link', { name: 'Déguster à l’aveugle' }).click();
	for (const step of ['La structure', 'La longueur', 'Les arômes', 'Mes paris'])
		await page.getByRole('link', { name: new RegExp(`^Étape \\d, ${step}$`) }).click();
	const place = page.getByRole('button', { name: 'Poser mes paris' });
	await expect(place).toBeDisabled();
	await page.getByRole('button', { name: 'Loire' }).click();
	await page.getByRole('button', { name: 'Chenin blanc' }).click();
	await page.getByRole('button', { name: '2022' }).click();
	await expect(page.getByRole('button', { name: '2022' })).toHaveAttribute('aria-pressed', 'true');
	await page.locator('label', { has: page.getByRole('radio', { name: '4 sur 5' }) }).click();
	await place.click();
	await expect(page.getByRole('heading', { name: 'Blanc Bec' })).toBeVisible({ timeout: 10_000 });
	await expect(page.locator('[data-reveal="done"]')).toBeVisible({ timeout: 9_000 });
	await expect(page.locator('[data-reveal]')).toContainText('8 points');
	await page.getByRole('button', { name: 'Voir le classement' }).dispatchEvent('click');
	await page.getByRole('button', { name: 'Voir le bilan' }).click();
	await expect(page.getByRole('list', { name: 'Podium' })).toContainText('Toi');
	await page.getByRole('button', { name: 'Voir ma collection' }).click();
	await expect(page).toHaveURL(/\/collection$/);
	// Les capsules gagnées attendent la sortie de la soirée.
	await expect(page.getByRole('dialog')).toContainText(/Première soirée|Fin nez/);
	expect(await page.evaluate(() => localStorage.getItem('divinalisa.notebook.v1'))).toContain('Chinon');
	expect(await page.evaluate(() => localStorage.getItem('divinalisa.evening.v1'))).toBeNull();
});

test('la molette garde l’année touchée même si son défilement saccade', async ({ page }) => {
	await resume(page, oneWineEvening(), '/soiree/paris');
	const wheel = page.getByRole('group', { name: 'Millésime' });
	const year = wheel.getByRole('button', { name: '2016' });
	// Un défilement bloqué à mi-chemin, comme sur un téléphone lent.
	await wheel.evaluate((element) => {
		element.scrollTo = () => element.dispatchEvent(new Event('scroll'));
	});
	await year.dispatchEvent('click');
	await page.waitForTimeout(400);
	await expect(year).toHaveAttribute('aria-pressed', 'true');
});

test('les ressources restent ouvertes pendant la soirée, le rond y ramène', async ({ page }) => {
	await resume(page, oneWineEvening(), '/ressources');
	await page.getByRole('button', { name: 'À reprendre' }).click();
	await page.getByRole('link', { name: 'Reprendre la soirée' }).click();
	await expect(page.getByRole('link', { name: 'Déguster à l’aveugle' })).toBeVisible();
	// Une soirée à la fois.
	await page.goto('/soiree/organiser');
	await expect(page).toHaveURL(/\/soiree$/);
});

test('on ne revient pas à la fiche une fois les paris posés', async ({ page }) => {
	await resume(page, submit(oneWineEvening(), meId, answer), '/soiree/robe');
	await expect(page).toHaveURL(/\/soiree$/);
});

test('quitter une soirée demande confirmation', async ({ page }) => {
	await resume(page, oneWineEvening());
	await page.getByRole('button', { name: 'Quitter l’écran de la soirée' }).click();
	await page.getByRole('button', { name: 'Quitter définitivement' }).click();
	await expect(page).toHaveURL(/\/actus$/);
	await expect(page.getByRole('button', { name: 'À reprendre' })).toHaveCount(0);
});

test('l’hôte prépare ses vins, les ordonne et accueille', async ({ page }) => {
	await page.goto('/soiree/organiser');
	const welcome = page.getByRole('button', { name: 'Accueillir les invités' });
	await expect(welcome).toBeDisabled();
	await page.getByLabel('Nom de la soirée').fill('Chez moi');
	await page.getByRole('button', { name: 'Ajouter un vin' }).click();
	await page.getByRole('button', { name: /^Ajouter Bandol/ }).click();
	await page.getByRole('button', { name: 'Saisir une nouvelle bouteille' }).click();
	const form = page.getByRole('dialog', { name: 'Un vin à servir' });
	await form.getByRole('button', { name: 'Mettre au programme' }).click();
	await expect(form.getByRole('alert')).toContainText('au moins l’appellation ou le domaine');
	await form.getByLabel('Domaine').fill('Clos du Test');
	await form.getByLabel('Millésime').fill('2021');
	await form.getByRole('button', { name: 'Mettre au programme' }).click();
	await expect(page.getByText('Sans pari sur : région et cépage')).toBeVisible();
	await page.getByRole('button', { name: 'Servir Clos du Test plus tôt' }).click();
	await expect(page.getByRole('listitem').first()).toContainText('Clos du Test');
	// La préparation survit à un rechargement.
	await page.reload();
	await expect(page.getByRole('listitem').first()).toContainText('Clos du Test');
	await welcome.click();
	await expect(page.getByRole('img', { name: 'QR code de la soirée' })).toBeVisible();
	await page.getByRole('button', { name: 'Lancer le premier vin' }).click({ timeout: 8_000 });
	await expect(page.getByRole('button', { name: 'Révéler sans attendre' })).toBeVisible();
});

test('l’hôte révèle et clôt, sans figurer au classement', async ({ page }) => {
	await resume(page, oneWineEvening('host'));
	await page.getByRole('button', { name: 'Révéler la bouteille' }).click();
	await page.getByRole('heading', { name: 'Blanc Bec' }).click({ force: true });
	await page.getByRole('button', { name: 'Voir le classement' }).dispatchEvent('click');
	await expect(page.getByRole('list', { name: 'Classement' })).not.toContainText('Toi');
	await page.getByRole('button', { name: 'Clore la soirée' }).click();
	await expect(page.getByRole('list', { name: 'Podium' })).not.toContainText('Toi');
	await page.getByRole('button', { name: 'Terminer la soirée' }).click();
	await expect(page).toHaveURL(/\/actus$/);
});
