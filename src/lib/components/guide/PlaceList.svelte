<script lang="ts">
	import { slide } from 'svelte/transition';
	import { motion } from '#lib/design/tokens.ts';
	import { areaColors } from '#lib/design/wine-styles.ts';
	import { appellationPath, type Appellation, type Atlas, type Place } from '#lib/domain/atlas.ts';
	import type { CruGroup } from '#lib/domain/cru-ranks.ts';
	import { countAppellations, vineyardOf, type TreeRow, type Vineyard } from '#lib/domain/vineyard-tree.ts';
	import { link } from '#lib/paths.ts';
	import Icon from '../Icon.svelte';
	import NoData from '../NoData.svelte';
	import CruSeal from './CruSeal.svelte';
	import WineDots from './WineDots.svelte';

	/**
	 * Comment le vignoble se construit : les AOC de toute la région, puis chaque sous-région et ses AOC.
	 * Un sceau sur une AOC ouvre ses crus. Un numéro en couleur : j'y ai goûté un vin.
	 */
	let { atlas, place, root, tasted }: { atlas: Atlas; place: Place; root: string; tasted: ReadonlySet<string> } = $props();

	const area = $derived(place.kind === 'region' ? undefined : place.area);
	const chosen = $derived(place.kind === 'appellation' ? place.appellation : undefined);
	const vineyard = $derived(vineyardOf(atlas, area, true));
	const crusIn = ({ lists }: Vineyard) => lists.flatMap(({ rows }) => rows.flatMap(({ crus }) => crus));
	const describe = (own: number, tree: Vineyard) => {
		if (own) return `${own} AOC`;
		const [group] = crusIn(tree).filter(({ entries }) => entries.length);
		// Une zone sans AOC à elle, comme la Montagne de Reims, porte celles de toute la région.
		return group ? `${group.entries.length} ${group.title.toLowerCase()}` : `AOC ${atlas.name}`;
	};
	const folders = $derived.by(() => {
		if (place.kind !== 'region' || !atlas.areas.length) return [];
		const regional = vineyard.lists.flatMap(({ rows }) => rows);
		return [
			...(regional.length ? [{ slug: 'aoc-regionales', name: 'AOC régionales', color: undefined, tree: vineyard, count: `${regional.length} AOC`, href: undefined }] : []),
			...atlas.areas.map((entry, index) => {
				const tree = vineyardOf(atlas, entry);
				return { slug: entry.slug, name: entry.name, color: areaColors[index % areaColors.length] as string, tree, count: describe(countAppellations(atlas, entry), tree), href: `${root}/${entry.slug}` };
			})
		];
	});
	const ranks = $derived.by(() => {
		const present = new Set((folders.length ? folders.map(({ tree }) => tree) : [vineyard]).flatMap(crusIn).map(({ rank }) => rank));
		return (['grand', 'premier', 'cru'] as const).filter((rank) => present.has(rank));
	});

	let opened = $state('');
	/** Les AOC dont les crus sont dépliés. Celle où l'on est, ou la seule de la liste, l'est d'avance. */
	let toggled = $state<Record<string, boolean>>({});
	const isOpen = ({ entry, crus }: TreeRow, isOnly: boolean, key: string) =>
		toggled[key] ?? (isOnly || (!!chosen && (entry === chosen || crus.some(({ entries }) => entries.includes(chosen)))));
	const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const unfold = (node: Element) => slide(node, { duration: isCalm() ? 0 : motion.base });
</script>

{#snippet name(entry: Appellation, number?: number, path = appellationPath(entry))}
	<a class={['name', { current: entry === chosen }]} aria-current={entry === chosen ? 'true' : undefined} href={link(`${root}/${path}`)} data-sveltekit-reset="false">
		<i class={[number ? 'number' : 'ring', { tasted: tasted.has(path) }]}>{number ?? ''}</i>
		<strong>{entry.name}{#if tasted.has(path)}<span class="visually-hidden">, déjà goûtée</span>{/if}</strong>
	</a>
{/snippet}

{#snippet cruList({ rank, title, entries }: CruGroup, of: string, numbers: Vineyard['numbers'])}
	<h4><CruSeal {rank} size={26} />{title}</h4>
	{#if entries.length}
		<ul class="rows" aria-label="{title}, {of}">
			{#each entries as entry (entry.slug)}<li class="row">{@render name(entry, numbers.get(entry))}</li>{/each}
		</ul>
	{:else}<NoData />{/if}
{/snippet}

{#snippet tree({ lists, numbers }: Vineyard, folder: string, isTitled: boolean, isOnly = lists.length === 1 && lists[0].rows.length === 1)}
	{#each lists as { title, rows } (title)}
		{#if isTitled}<h3>{title}</h3>{/if}
		<ul class="rows" aria-label={title}>
			{#each rows.map((row) => ({ row, key: `${folder}/${row.entry.slug}`, own: row.entry.name })) as { row, key, own } (key)}
				<li>
					<div class="row">
						{@render name(row.entry, numbers.get(row.entry))}
						{#if row.crus.length}
							<button
								class="seals"
								aria-expanded={isOpen(row, isOnly, key)}
								aria-label="{row.crus.map((group) => group.title).join(', ')} : {own}"
								onclick={() => (toggled[key] = !isOpen(row, isOnly, key))}
							>
								{#each row.crus as { rank } (rank)}<CruSeal {rank} />{/each}
								<Icon name="down" size={16} />
							</button>
						{/if}
						{#if row.entry.wines}<WineDots wines={row.entry.wines} />{/if}
					</div>
					{#if row.crus.length && isOpen(row, isOnly, key)}
						<div class="crus" transition:unfold>{#each row.crus as group (group.rank)}{@render cruList(group, own, numbers)}{/each}</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/each}
{/snippet}

{#if ranks.length}<p class="legend">{#each ranks as rank (rank)}<CruSeal {rank} size={28} isNamed />{/each}</p>{/if}
{#if folders.length}
	<ul class="folders" aria-label="Le vignoble">
		{#each folders as { slug, name: folder, color, count, href, tree: inside } (slug)}
			<li>
				<button class="folder" aria-expanded={opened === slug} aria-controls="dossier-{slug}" onclick={() => (opened = opened === slug ? '' : slug)}>
					<i class={['swatch', { all: !color }]} style:background={color}></i>
					<span class="words"><strong>{folder}</strong><small>{count}</small></span>
					<Icon name="down" size={20} />
				</button>
				{#if opened === slug}
					<div class="inside" id="dossier-{slug}" transition:unfold>
						{@render tree(inside, slug, !!href)}
						{#if href}<a class="see" href={link(href)} data-sveltekit-reset="false">Voir sur la carte <Icon name="next" size={18} /></a>{/if}
					</div>
				{/if}
			</li>
		{/each}
	</ul>
{:else}
	<div>{@render tree(vineyard, area?.slug ?? '', true)}</div>
{/if}

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
		font-size: 14px;
		font-weight: 700;
	}
	button :global(svg:last-child) {
		flex: none;
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	[aria-expanded='true'] > :global(svg:last-child) {
		rotate: 180deg;
	}
	.folder {
		display: flex;
		align-items: center;
		gap: 13px;
		width: 100%;
		min-height: 74px;
		border-bottom: 1px solid var(--rule);
		text-align: left;
	}
	.folder:active,
	.name:active {
		background: var(--veil);
	}
	.words {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: 3px;
	}
	.folder strong {
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.025em;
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
	.inside {
		padding: 4px 0 22px 20px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 10px;
		border-bottom: 1px solid var(--rule);
	}
	.name {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 11px;
		min-height: 56px;
		padding-block: 8px;
	}
	.name strong {
		min-width: 0;
		font: 400 21px/1.08 var(--font-display);
		letter-spacing: -0.015em;
	}
	.seals {
		flex: none;
		display: flex;
		align-items: center;
		gap: 3px;
		min-width: 48px;
		min-height: 48px;
		justify-content: flex-end;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	.seals:active {
		scale: 0.92;
	}
	/* Les crus, un cran plus loin que leur AOC. */
	.crus {
		padding: 4px 0 14px 37px;
	}
	.crus .name {
		min-height: 48px;
	}
	.crus .name strong {
		font-size: 18.5px;
	}
	h4 {
		display: flex;
		align-items: center;
		gap: 8px;
		padding-block: 12px 6px;
		font: 750 14px/1.2 var(--font-ui);
	}
	.see {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 48px;
		margin-top: 6px;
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
	.crus .ring {
		width: 10px;
		height: 10px;
		margin-inline: 0;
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
		padding-block: 20px 2px;
		font: 800 16px/1.2 var(--font-ui);
		color: var(--accent);
	}
</style>
