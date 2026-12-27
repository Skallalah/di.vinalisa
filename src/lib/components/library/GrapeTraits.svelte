<script lang="ts">
	import { grapeTraits } from '#lib/domain/library.ts';
	import Drawing from '../Drawing.svelte';
</script>

<h2>Ce qui le distingue</h2>
<ul>
	{#each grapeTraits as { label, drawing } (label)}<li><Drawing name={drawing} size={76} />{label}</li>{/each}
</ul>

<style>
	h2 {
		margin-top: 16px;
		font-size: 34px;
		letter-spacing: -0.035em;
		color: var(--title);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 26px 0;
		padding-block: 8px 14px;
	}
	li {
		flex: 0 0 33.3%;
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 12px;
		padding-inline: 6px;
		font-weight: 600;
		line-height: 1.2;
		text-align: center;
	}
</style>
