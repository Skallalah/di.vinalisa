<script lang="ts">
	import { slide } from 'svelte/transition';
	import { motion } from '#lib/design/tokens.ts';
	import { areaColors } from '#lib/design/wine-styles.ts';
	import { appellationLists, appellationPath, appellationsOf, type AppellationList, type Atlas, type Place } from '#lib/domain/atlas.ts';
	import { cruRanks } from '#lib/domain/cru-ranks.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { link } from '#lib/paths.ts';
	import Icon from '../Icon.svelte';
	import CruSeal from './CruSeal.svelte';
	import WineDots from './WineDots.svelte';

	/**
	 * Comment le vignoble se construit : ses sous-régions, puis les AOC de toute la région. Une ligne touchée s'ouvre sur ses AOC,
	 * avec le numéro qu'elles ont sur la carte. Un numéro en couleur : j'y ai goûté un vin.
	 */
	let {
		atlas,
		place,
		root,
		tasted,
		noteOf = () => undefined
	}: { atlas: Atlas; place: Place; root: string; tasted: ReadonlySet<string>; noteOf?: (area?: string) => string | undefined } = $props();

	const regional = 'aoc-regionales';
	const area = $derived(place.kind === 'region' ? undefined : place.area);
	const chosen = $derived(place.kind === 'appellation' ? place.appellation : undefined);
	const lists = $derived(appellationLists(atlas, area));
	const countOf = (all: readonly AppellationList[]) => {
		const entries = all.flatMap((list) => list.entries);
		const own = entries.filter(({ within }) => !within).length;
		return own ? `${own} AOC` : `${entries.length} ${atlas.name === 'Alsace' ? 'grands crus' : 'crus'}`;
	};
	const folders = $derived(
		place.kind === 'region' && atlas.areas.length
			? [
					...atlas.areas.map((entry, index) => ({
						slug: entry.slug,
						name: entry.name,
						color: areaColors[index % areaColors.length] as string | undefined,
						text: entry.text ?? noteOf(entry.name),
						lists: appellationLists(atlas, entry),
						// Une zone sans AOC à elle, comme la Montagne de Reims, porte celles de toute la région.
						count: appellationsOf(atlas, entry).length ? countOf(appellationLists(atlas, entry)) : 'AOC Champagne',
						href: `${root}/${entry.slug}` as string | undefined
					})),
					...(lists.length ? [{ slug: regional, name: 'AOC régionales', color: undefined, text: noteOf(), lists, count: countOf(lists), href: undefined }] : [])
				]
			: []
	);
	const ranks = $derived((['premier', 'grand'] as const).filter((rank) =>
		(folders.length ? folders.flatMap((folder) => folder.lists) : lists).some(({ entries }) => entries.some((entry) => cruRanks(entry).includes(rank)))
	));

	let opened = $state('');
	const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
</script>

{#snippet rows({ title, isNumbered, entries }: AppellationList, isTitled = true)}
	{#if title && isTitled}<h3>{title}</h3>{/if}
	<ul class="rows" aria-label={title ?? 'Appellations'}>
		{#each entries.map((entry) => ({ entry, path: appellationPath(entry) })) as { entry, path }, index (path)}
			<li>
				<a class={{ current: entry === chosen }} aria-current={entry === chosen ? 'true' : undefined} href={link(`${root}/${path}`)} data-sveltekit-reset="false">
					<i class={[isNumbered ? 'number' : 'ring', { tasted: tasted.has(path) }]}>{isNumbered ? index + 1 : ''}</i>
					<strong>{entry.name}{#if tasted.has(path)}<span class="visually-hidden">, déjà goûtée</span>{/if}</strong>
					{#each cruRanks(entry) as rank (rank)}<CruSeal {rank} />{/each}
					<WineDots wines={entry.wines ?? []} />
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

{#if ranks.length}<p class="legend">{#each ranks as rank (rank)}<CruSeal {rank} size={30} isNamed />{/each}</p>{/if}
{#if folders.length}
	<ul class="folders" aria-label="Sous-régions">
		{#each folders as { slug, name, color, text, lists: inside, count, href } (slug)}
			<li>
				<button aria-expanded={opened === slug} aria-controls="dossier-{slug}" onclick={() => (opened = opened === slug ? '' : slug)}>
					<i class={['swatch', { all: !color }]} style:background={color}></i>
					<span class="words"><strong>{name}</strong><small>{count}</small></span>
					<Icon name="down" size={20} />
				</button>
				{#if opened === slug}
					<div id="dossier-{slug}" transition:slide={{ duration: isCalm() ? 0 : motion.base }}>
						{#if text}<p class="text">{typeset(text)}</p>{/if}
						{#each inside as list (list.title ?? '')}{@render rows(list, inside.length > 1)}{/each}
						{#if href}<a class="see" href={link(href)} data-sveltekit-reset="false">Voir sur la carte <Icon name="next" size={18} /></a>{/if}
					</div>
				{/if}
			</li>
		{/each}
	</ul>
{:else}
	{#each lists as list (list.title ?? '')}{@render rows(list)}{/each}
{/if}

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 22px;
		font-size: 14.5px;
		font-weight: 700;
	}
	button,
	.rows a {
		display: flex;
		align-items: center;
		gap: 13px;
		width: 100%;
		border-bottom: 1px solid var(--rule);
		text-align: left;
	}
	button {
		min-height: 74px;
	}
	button :global(svg) {
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	[aria-expanded='true'] :global(svg) {
		rotate: 180deg;
	}
	.rows a {
		gap: 11px;
		min-height: 56px;
		padding-block: 8px;
	}
	button:active,
	a:active {
		background: var(--veil);
	}
	.words {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: 3px;
	}
	button strong {
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.025em;
	}
	.rows strong {
		flex: 1;
		min-width: 0;
		font: 400 21px/1.08 var(--font-display);
		letter-spacing: -0.015em;
	}
	small {
		font-size: 14px;
		font-weight: 650;
		color: var(--text-soft);
	}
	.swatch {
		flex: none;
		width: 30px;
		height: 42px;
		clip-path: polygon(9px 0, 100% 0, calc(100% - 9px) 100%, 0 100%);
	}
	/* Toute la région : toutes ses couleurs. */
	.all {
		background: linear-gradient(107deg, #651b1b 33%, #b66a63 33% 66%, #8b6858 66%);
	}
	.folders [id] {
		padding: 4px 0 22px 20px;
	}
	.text {
		padding-block: 14px 6px;
		font: italic 400 18px/1.35 var(--font-accent);
		text-wrap: pretty;
	}
	.see {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 48px;
		font-weight: 800;
		color: var(--accent);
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
		width: 14px;
		height: 14px;
		margin-inline: 6px;
		border: 1.3px solid var(--accent);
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
	h3 {
		margin-top: 20px;
		font: 800 16px/1.2 var(--font-ui);
		color: var(--accent);
	}
</style>
