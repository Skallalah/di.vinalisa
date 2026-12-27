<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlaceBottle from '#lib/components/account/PlaceBottle.svelte';
	import PlaceHero from '#lib/components/account/PlaceHero.svelte';
	import { appellationSlug, computeRegionProgress, findGroup } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps } from './$types';

	/** Une sous-région : les appellations goûtées, par leur bouteille, puis celles à découvrir. */
	let { data }: PageProps = $props();

	const progress = $derived(computeRegionProgress(data.name, notebookState.wines));
	const group = $derived(findGroup(progress, data.area)!);
	const tasted = $derived(group.appellations.filter(({ wines }) => wines.length));
	const others = $derived(group.appellations.filter(({ wines }) => !wines.length));
	const here = $derived(`/compte/regions/${regionSlug(data.name)}`);
</script>

<svelte:head><title>{group.title}, {data.name} | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlaceHero
		title={group.title}
		lead={data.name}
		back={here}
		backLabel={data.name}
		{progress}
		names={group.appellations.map(({ name }) => name)}
		tasted={group.tastedCount}
		total={group.appellations.length}
	/>
	{#if tasted.length}
		<section>
			<h2>Déjà goûtées</h2>
			<ul class="shelf" aria-label="Déjà goûtées">
				{#each tasted as { name, wines } (name)}
					<li>
						<a href="{here}/{group.slug}/{appellationSlug(name)}">
							<PlaceBottle wine={wines[0]} height={210} />
							<strong>{name}</strong>
							<span>{wines.length}&nbsp;vin{wines.length > 1 ? 's' : ''}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	{#if others.length}
		<section>
			<h2>À découvrir</h2>
			<ul class="names" aria-label="À découvrir">
				{#each others as { name } (name)}
					<li><a href="{here}/{group.slug}/{appellationSlug(name)}">{name}<Icon name="next" size={20} /></a></li>
				{/each}
			</ul>
		</section>
	{/if}
</PageMood>

<style>
	section {
		padding: 30px var(--gutter) 14px;
	}
	h2 {
		padding-top: 10px;
		border-top: 2px solid var(--accent);
		font: 800 21px/1.2 var(--font-ui);
		letter-spacing: -0.01em;
	}
	.shelf {
		display: flex;
		gap: 30px;
		margin-inline: calc(-1 * var(--gutter));
		padding: 24px var(--gutter) 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.shelf li {
		flex: none;
	}
	.shelf a {
		display: grid;
		justify-items: center;
		width: 124px;
		text-align: center;
	}
	.shelf strong {
		margin-top: 18px;
		font: 400 23px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.shelf a > :global(span:last-child) {
		margin-top: 4px;
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.names {
		padding: 6px 0 30px;
	}
	.names li + li {
		border-top: 1px solid var(--rule);
	}
	.names a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 54px;
		font: 400 21px/1.1 var(--font-display);
		letter-spacing: -0.02em;
	}
	.names :global(svg) {
		flex: none;
		color: var(--accent);
	}
</style>
