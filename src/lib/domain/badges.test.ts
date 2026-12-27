import { expect, it } from 'vitest';
import { computeBadges, findLatestBadge, findNextBadge, gainedBadges, type BadgeId } from './badges.ts';
import { noteToWine } from './notebook.ts';
import { regionNames } from './regions.ts';
import { createDraft, type TastingNote } from './tasting-note.ts';
import type { Wine } from './wine.ts';

const wine = (patch: Partial<Wine>): Wine => ({ id: String(Math.random()), title: 'x', type: 'red', grapes: [], ...patch });
const note = (patch: Partial<TastingNote>): TastingNote => ({
	...createDraft('red', String(Math.random()), '2026-12-26T20:00:00.000Z'), rating: 3, savedAt: '', ...patch
});
const badge = (id: BadgeId, wines: Wine[], notes: TastingNote[] = []) =>
	computeBadges(wines, notes).find((candidate) => candidate.id === id)!;
const fromRegions = (count: number) => regionNames.slice(0, count).map((region) => wine({ region }));

it('la capsule des régions passe du cuivre à l’argent puis à l’or', () => {
	expect(badge('regions', fromRegions(2))).toMatchObject({ metal: null, level: 0, count: 2, goal: 3 });
	expect(badge('regions', fromRegions(3))).toMatchObject({ metal: 'copper', level: 1, goal: 6 });
	expect(badge('regions', fromRegions(6))).toMatchObject({ metal: 'silver', goal: 12 });
	expect(badge('regions', fromRegions(12))).toMatchObject({ metal: 'gold', isComplete: true });
});
it('compte chaque région une fois, quelle que soit son écriture, et ignore les inconnues', () => {
	expect(badge('regions', [wine({ region: 'Loire' }), wine({ region: 'val de Loire' }), wine({ region: 'Mars' }), wine({})]).count).toBe(1);
});
it('demande des millésimes différents d’une même appellation', () => {
	const chinon = { appellation: 'Chinon', vintage: 2022 };
	expect(badge('vintages', [wine(chinon), wine(chinon), wine({ appellation: 'Bandol', vintage: 2020 })]).count).toBe(1);
	expect(badge('vintages', [wine(chinon), wine({ ...chinon, vintage: 2023 })]).metal).toBe('copper');
});
it('une capsule à palier unique est en or', () => {
	expect(badge('colors', [wine({}), wine({ type: 'white' }), wine({ type: 'sparkling' })]).metal).toBe('gold');
	expect(badge('island', [wine({ region: 'Corse' })]).metal).toBe('gold');
	const grapes = ['Syrah', 'Grenache', 'Merlot'].map((name) => ({ name, isDominant: false }));
	expect(badge('blend', [wine({ grapes })]).metal).toBe('gold');
});
it('lit les fiches : arômes, robes, longueur, notes franches', () => {
	const notes = [
		note({ aromas: ['rose', 'silex', 'violette'], rating: 1, finish: [9, 9, 8, 7, 6, 5, 4] }),
		note({ aromas: ['rose', 'salin', 'boise'], rating: 5 })
	];
	expect(badge('aromas', [], notes)).toMatchObject({ count: 5, metal: 'copper' });
	expect(badge('robes', [], notes).count).toBe(1);
	expect(badge('finish', [], notes).metal).toBe('gold');
	expect(badge('ratings', [], notes).metal).toBe('gold');
	expect(badge('ratings', [], notes.slice(1)).metal).toBeNull();
});
it('ne récompense jamais la quantité', () => {
	const many = Array.from({ length: 50 }, () => note({}));
	expect(computeBadges(many.map(noteToWine), many).every(({ metal }) => metal === null)).toBe(true);
});
it('les soirées donnent leurs deux capsules', () => {
	const evenings = [{ grapesFound: 1 }, { grapesFound: 2 }];
	const badges = computeBadges([], [], evenings);
	expect(badges.find(({ id }) => id === 'evening')).toMatchObject({ metal: 'gold', isComplete: true });
	expect(badges.find(({ id }) => id === 'blind')).toMatchObject({ count: 3, metal: 'silver' });
	expect(computeBadges([], []).find(({ id }) => id === 'blind')!.metal).toBeNull();
});
it('propose la capsule la plus proche, rien quand tout est fini', () => {
	expect(findNextBadge(computeBadges(fromRegions(11), []))?.id).toBe('regions');
	expect(findNextBadge([])).toBeUndefined();
});
it('repère les capsules gagnées entre deux états, montées de métal comprises', () => {
	const gained = gainedBadges(computeBadges(fromRegions(5), []), computeBadges(fromRegions(6), []));
	expect(gained.map(({ id, metal }) => [id, metal])).toContainEqual(['regions', 'silver']);
	expect(gainedBadges(computeBadges(fromRegions(6), []), computeBadges(fromRegions(5), []))).toEqual([]);
});
it('la dernière capsule est celle du dernier événement qui en a débloqué une', () => {
	expect(findLatestBadge([], [])).toBeUndefined();
	const first = { ...wine({ region: 'Corse' }), session: 1 as const };
	const later = fromRegions(3).map((found) => ({ ...found, session: 2 as const }));
	expect(findLatestBadge([first], [])?.id).toBe('island');
	expect(findLatestBadge([first, ...later], [])?.id).toBe('regions');
	const notes = [note({ rating: 1, savedAt: '2027-01-01' }), note({ rating: 5, savedAt: '2027-01-02' })];
	expect(findLatestBadge([...notes.map(noteToWine), first, ...later], notes)?.id).toBe('ratings');
	expect(findLatestBadge([first], notes, [{ grapesFound: 0, date: '2027-01-03' }])?.id).toBe('evening');
});
