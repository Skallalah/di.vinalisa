import { normalizeRegion } from './collection.ts';
import { tastedWines } from './tasted-wines.ts';
import type { Wine, WineType } from './wine.ts';

export interface GazetteIssue {
	/** Numéro de la dégustation racontée. */
	number: number;
	wines: readonly Wine[];
	regions: readonly string[];
}

const servingOrder: readonly WineType[] = ['sparkling', 'white', 'red'];

function createIssue(number: number): GazetteIssue {
	const wines = tastedWines
		.filter(({ session }) => session === number)
		.toSorted((a, b) => servingOrder.indexOf(a.type) - servingOrder.indexOf(b.type));
	return { number, wines, regions: [...new Set(wines.flatMap(({ region }) => (region ? [normalizeRegion(region)] : [])))] };
}

/** Les trois dégustations Di.Vinalisa, racontées à partir de leurs vins. */
export const issues: readonly GazetteIssue[] = [3, 2, 1].map(createIssue);

export const findIssue = (number: string) => issues.find((issue) => String(issue.number) === number);

/** Les éditions PDF, annoncées tant que leurs fichiers ne sont pas fournis. */
export const printedEditions = ['Numéro 3, décembre 2026', 'Numéro 2, avril 2026', 'Numéro spécial Noël 2025-2026'] as const;
