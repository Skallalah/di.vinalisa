<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlaceBottle from '#lib/components/account/PlaceBottle.svelte';
	import PlaceHero from '#lib/components/account/PlaceHero.svelte';
	import { computeRegionProgress, findAppellation, findGroup, regionalTitle } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps } from './$types';

	/** Une appellation : où elle est, et les bouteilles que j'en ai goûtées. */
	let { data }: PageProps = $props();

	const progress = $derived(computeRegionProgress(data.name, notebookState.wines));
	const group = $derived(findGroup(progress, data.area)!);
	const found = $derived(findAppellation(group, data.appellation)!);
	const place = $derived(group.title === regionalTitle ? data.name : `${group.title}, ${data.name}`);
</script>

<svelte:head><title>{found.name} | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlaceHero
		title={found.name}
		lead={place}
		back="/compte/regions/{regionSlug(data.name)}/{group.slug}"
		backLabel={group.title}
		{progress}
		names={[found.name]}
	/>
	{#if found.wines.length}
		<section>
			<h2>Mes bouteilles <span>{found.wines.length}</span></h2>
			<ul aria-label="Mes bouteilles">
				{#each found.wines as wine (wine.id)}
					<li>
						<a href="/collection/{wine.id}">
							<PlaceBottle {wine} height={320} />
							<strong>{wine.title}</strong>
							<span>{[wine.estate, wine.vintage].filter(Boolean).join(', ')}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		<section class="empty">
			<PlaceBottle height={240} />
			<div>
				<h2>Pas encore goûtée</h2>
				<p>Sa bouteille apparaîtra ici.</p>
				<a href="/deguster">Noter un vin</a>
			</div>
		</section>
	{/if}
</PageMood>

<style>
	section {
		padding: 30px var(--gutter) 48px;
	}
	h2 {
		display: flex;
		justify-content: space-between;
		padding-top: 10px;
		border-top: 2px solid var(--accent);
		font: 800 21px/1.2 var(--font-ui);
		letter-spacing: -0.01em;
	}
	h2 span {
		color: var(--accent);
	}
	ul {
		display: flex;
		justify-content: safe center;
		gap: 36px;
		margin-inline: calc(-1 * var(--gutter));
		padding: 28px var(--gutter) 0;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		flex: none;
	}
	li a {
		display: grid;
		justify-items: center;
		width: 200px;
		text-align: center;
	}
	strong {
		margin-top: 22px;
		font: 400 28px/1.02 var(--font-display);
		letter-spacing: -0.035em;
	}
	li a > :global(span:last-child) {
		margin-top: 6px;
		font-size: 15px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.empty {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 30px;
	}
	.empty h2 {
		padding: 0;
		border: 0;
		font: 400 34px/1 var(--font-display);
		letter-spacing: -0.035em;
	}
	.empty p {
		margin-top: 8px;
	}
	.empty a {
		display: inline-grid;
		place-items: center;
		min-height: 52px;
		margin-top: 20px;
		padding-inline: 26px;
		border-radius: 26px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
</style>
