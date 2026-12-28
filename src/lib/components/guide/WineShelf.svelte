<script lang="ts">
	import { describeWine } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import BottleStage from '../BottleStage.svelte';
	import { link } from '#lib/paths.ts';

	/** Une rangée de bouteilles en miniature, à faire défiler, chacune menant à sa fiche. */
	let { wines, label }: { wines: readonly Wine[]; label: string } = $props();
</script>

<ul aria-label={label}>
	{#each wines as wine (wine.id)}
		<li>
			<a href={link(`/collection/${wine.id}`)} aria-label="{wine.title}, {describeWine(wine)}">
				<div><BottleStage {wine} /></div>
				<strong>{wine.title}</strong>
				<span>{describeWine(wine)}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		margin-inline: calc(-1 * var(--gutter));
		padding-inline: 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		flex: 0 0 27%;
		view-timeline: --bottle-light inline;
	}
	a {
		display: grid;
		justify-items: center;
		gap: 3px;
		padding-inline: 6px;
		text-align: center;
	}
	div {
		height: 148px;
		margin-bottom: 9px;
	}
	strong {
		font: 400 16px/1.05 var(--font-display);
	}
	span {
		font-size: 12px;
		line-height: 1.3;
	}
</style>
