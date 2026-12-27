<script lang="ts">
	import type { Booklet } from '#lib/domain/booklets.ts';
	import { link } from '#lib/paths.ts';
	import BottleStage from '../BottleStage.svelte';
	import Icon from '../Icon.svelte';

	/** L'escalier du carnet : la meilleure en haut, les suivantes une marche plus bas. */
	let { booklet }: { booklet: Booklet } = $props();
	const title = $derived(booklet.isRanked ? 'Le classement' : 'Mes préférées');
</script>

<div class="best">
	<h2><Icon name="medal" size={34} />{title}</h2>
	<ol aria-label={title} class={{ equal: !booklet.isRanked }}>
		{#each booklet.best as wine, index (wine.id)}
			<li style:--step={booklet.isRanked ? index : 0}>
				<a href={link(`/collection/${wine.id}`)} aria-label="{booklet.isRanked ? `${index + 1}. ` : ''}{wine.title}">
					<span class="bottle"><BottleStage {wine} /></span>
					{#if booklet.isRanked}<b>{index + 1}</b>{/if}
				</a>
			</li>
		{/each}
	</ol>
</div>

<style>
	.best {
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 8px;
		font: italic 400 21px/1 var(--font-accent);
	}
	ol {
		display: flex;
		justify-content: space-between;
	}
	.equal {
		justify-content: space-evenly;
	}
	li {
		padding-top: calc(var(--step) * 30px);
	}
	a {
		display: grid;
		justify-items: center;
		gap: 8px;
	}
	.bottle {
		display: block;
		height: 178px;
	}
	.equal .bottle {
		height: 214px;
	}
	b {
		font: 800 25px/1 var(--font-ui);
	}
</style>
