<script lang="ts">
	import { describeWine } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import BottleStage from '../BottleStage.svelte';
	import BottomSheet from '../BottomSheet.svelte';

	/** Ajouter un vin au programme : un de sa collection, ou un nouveau. */
	let { chosen, onpick, oncreate }: { chosen: readonly Wine[]; onpick: (wine: Wine) => void; oncreate: () => void } = $props();

	let sheet = $state<BottomSheet>();
	const wines = $derived(notebookState.wines.filter(({ id }) => !chosen.some((wine) => wine.id === id)));

	export const open = () => sheet?.open();
	function create() {
		sheet?.close();
		oncreate();
	}
</script>

<BottomSheet bind:this={sheet} title="Quel vin sers-tu ?">
	<div class="list">
		<button class="new" onclick={create}>Saisir une nouvelle bouteille</button>
		<h3>Dans ta collection</h3>
		<ul>
			{#each wines as wine (wine.id)}
				<li>
					<button aria-label="Ajouter {wine.title}, {describeWine(wine)}" onclick={() => onpick(wine)}>
						<span class="bottle"><BottleStage {wine} /></span>
						<strong>{wine.title}</strong>
						<small>{describeWine(wine)}</small>
					</button>
				</li>
			{/each}
		</ul>
	</div>
</BottomSheet>

<style>
	.list {
		padding: 6px var(--gutter) 30px;
		overflow-y: auto;
	}
	.new {
		width: 100%;
		min-height: 56px;
		border-radius: 28px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 800;
	}
	h3 {
		margin: 28px 0 14px;
		font-size: 26px;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 26px 8px;
	}
	li button {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 3px;
		width: 100%;
	}
	.bottle {
		display: block;
		height: 170px;
		margin-bottom: 8px;
	}
	strong {
		font: 400 19px/1.05 var(--font-display);
	}
	small {
		font-size: 12px;
		line-height: 1.25;
	}
</style>
