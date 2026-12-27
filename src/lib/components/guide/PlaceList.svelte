<script lang="ts">
	import { areaColors } from '#lib/design/wine-styles.ts';
	import { appellationLists, appellationPath, appellationsOf, areaFacts, type Appellation, type Atlas, type Place } from '#lib/domain/atlas.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { link } from '#lib/paths.ts';
	import BottleStage from '../BottleStage.svelte';
	import Icon from '../Icon.svelte';
	import WineDots from './WineDots.svelte';

	/** Ce qu'on peut ouvrir depuis un lieu : ses sous-régions, ou ses AOC avec le numéro qu'elles ont sur la carte. */
	let { atlas, place, root, tasted }: { atlas: Atlas; place: Place; root: string; tasted: ReadonlyMap<string, readonly Wine[]> } = $props();

	const area = $derived(place.kind === 'region' ? undefined : place.area);
	const chosen = $derived(place.kind === 'appellation' ? place.appellation : undefined);
	const lists = $derived(appellationLists(atlas, area));
	const areas = $derived(
		place.kind === 'region'
			? atlas.areas.map((entry) => {
					const own = appellationsOf(atlas, entry);
					const counted = own.filter(({ within }) => !within);
					return {
						...entry,
						wines: areaFacts(atlas, entry).wines,
						count: own.length ? `${own.length} ${counted.length ? 'AOC' : atlas.name === 'Alsace' ? 'grands crus' : 'crus'}` : 'AOC Champagne',
						tasted: counted.filter((item) => tasted.has(appellationPath(item))).length
					};
				})
			: []
	);
	const bottlesOf = (entry: Appellation) => tasted.get(appellationPath(entry)) ?? [];
</script>

{#if areas.length}
	<ul aria-label="Sous-régions">
		{#each areas as { slug, name, wines, count, tasted: done }, index (slug)}
			<li>
				<a href={link(`${root}/${slug}`)} data-sveltekit-reset="false">
					<i class="swatch" style:background={areaColors[index % areaColors.length]}></i>
					<span class="words"><strong>{name}</strong><small>{count}{#if done}, {done} {done > 1 ? 'goûtées' : 'goûtée'}{/if}</small></span>
					<WineDots {wines} />
					<Icon name="next" size={18} />
				</a>
			</li>
		{/each}
	</ul>
{/if}
{#each lists as { title, isNumbered, entries } (title ?? '')}
	{#if title}<h3>{title}</h3>{/if}
	<ul aria-label={title ?? 'Appellations'}>
		{#each entries.map((entry) => ({ entry, bottles: bottlesOf(entry) })) as { entry, bottles }, index (entry.slug)}
			<li>
				<a class={{ current: entry === chosen }} aria-current={entry === chosen ? 'true' : undefined} href={link(`${root}/${appellationPath(entry)}`)} data-sveltekit-reset="false">
					{#if isNumbered}<i class={['number', { tasted: bottles.length }]}>{index + 1}</i>{:else}<i class={['ring', { tasted: bottles.length }]}></i>{/if}
					<span class="words"><strong>{entry.name}</strong>{#if bottles.length}<small>{bottles.length > 1 ? `${bottles.length} bouteilles goûtées` : 'Goûtée'}</small>{/if}</span>
					{#if bottles.length}<span class="bottle" aria-hidden="true"><span><BottleStage wine={bottles[0]} /></span></span>{/if}
					<WineDots wines={entry.wines ?? []} />
				</a>
			</li>
		{/each}
	</ul>
{/each}

<style>
	a {
		display: flex;
		align-items: center;
		gap: 13px;
		min-height: 58px;
		padding-block: 8px;
		border-bottom: 1px solid var(--rule);
	}
	a:active {
		background: var(--veil);
	}
	.words {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: 2px;
	}
	strong {
		font: 400 22px/1.08 var(--font-display);
		letter-spacing: -0.015em;
	}
	small {
		font-size: 13px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.swatch {
		flex: none;
		width: 26px;
		height: 34px;
		clip-path: polygon(7px 0, 100% 0, calc(100% - 7px) 100%, 0 100%);
	}
	.number,
	.ring {
		flex: none;
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border: 1.3px solid #000;
		border-radius: 50%;
		background: #fff;
		font: 800 12px/1 var(--font-ui);
	}
	.ring {
		border: 1.3px dashed var(--accent);
		background: none;
	}
	.tasted {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.current strong {
		color: var(--accent);
		text-decoration: underline 1.5px;
		text-underline-offset: 5px;
	}
	.bottle {
		position: relative;
		flex: none;
		width: 26px;
		height: 50px;
	}
	.bottle > span {
		position: absolute;
		inset: 0 auto 0 50%;
		height: 100%;
		transform: translateX(-50%);
	}
	h3 {
		margin-top: 12px;
		font: 800 17px/1.2 var(--font-ui);
		color: var(--accent);
	}
</style>
