<script lang="ts">
	import type { AttendedTasting } from '#lib/domain/profile.ts';
	import BottleStage from '../BottleStage.svelte';
	import { link } from '#lib/paths.ts';

	/** Une dégustation : ses bouteilles posées sur une ligne, son nom, sa date. */
	let { tasting, height }: { tasting: AttendedTasting; height: number } = $props();
</script>

{#snippet content()}
	{#if tasting.wines.length}
		<span class="bottles" aria-hidden="true">{#each tasting.wines as wine (wine.id)}<i style:height="{height}px"><BottleStage {wine} /></i>{/each}</span>
	{/if}
	<strong>{tasting.title}</strong>
	<span class="detail">{tasting.date}, {tasting.detail}</span>
{/snippet}

{#if tasting.href}<a href={link(tasting.href)}>{@render content()}</a>{:else}<div>{@render content()}</div>{/if}

<style>
	a,
	div {
		display: grid;
		align-content: end;
		height: 100%;
	}
	.bottles {
		display: flex;
		align-items: flex-end;
		gap: 6px;
		margin-bottom: 14px;
		padding-inline: 4px;
		border-bottom: 1px solid var(--rule);
	}
	strong {
		font: 400 23px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.detail {
		margin-top: 4px;
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
	}
</style>
