<script lang="ts">
	import { cruLevels } from '#lib/domain/library.ts';
	import CruSeal from '../guide/CruSeal.svelte';
	import RichText from '../RichText.svelte';
	import Page from './Page.svelte';

	/** Les deux rangs, une page chacun, sous les mêmes sceaux que sur les cartes des régions. */
</script>

{#each cruLevels as { rank, name, text, trait } (rank)}
	<Page>
		<span class="seal" aria-hidden="true"><CruSeal {rank} size={168} /></span>
		<h2>{name}</h2>
		<div class="text"><RichText {text} /><RichText text={trait} /></div>
	</Page>
{/each}

<style>
	.seal {
		justify-self: center;
	}
	h2 {
		font-size: 52px;
		line-height: 1;
		letter-spacing: -0.04em;
		text-align: center;
		color: var(--color-wine);
	}
	.text {
		display: grid;
		gap: 16px;
		font: 400 21px/1.36 var(--font-display);
		text-wrap: pretty;
	}
</style>
