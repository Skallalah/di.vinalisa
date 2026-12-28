<script lang="ts">
	import { cruLevels } from '#lib/domain/library.ts';
	import CruSeal from '../guide/CruSeal.svelte';
	import RichText from '../RichText.svelte';

	/** Les deux rangs, sous les mêmes sceaux que sur les cartes des régions. */
</script>

<ol>
	{#each cruLevels as { rank, name, text, trait } (rank)}
		<li>
			<span aria-hidden="true"><CruSeal {rank} size={104} /></span>
			<h2>{name}</h2>
			<RichText {text} />
			<RichText text={trait} />
		</li>
	{/each}
</ol>

<style>
	li {
		display: grid;
		gap: 12px;
		padding-block: 30px;
		border-top: 1px solid var(--rule);
	}
	li:last-child {
		padding-bottom: 0;
	}
	h2 {
		margin-top: 4px;
		font-size: 40px;
		line-height: 1;
		letter-spacing: -0.04em;
		color: var(--color-wine);
	}
	li > :global(p) {
		font: 400 20px/1.36 var(--font-display);
		text-wrap: pretty;
	}
</style>
