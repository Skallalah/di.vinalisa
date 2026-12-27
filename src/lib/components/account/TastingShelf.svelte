<script lang="ts">
	import type { AttendedTasting } from '#lib/domain/profile.ts';
	import BottleStage from '../BottleStage.svelte';

	/** Les dégustations où j'étais, chacune avec les bouteilles qu'on y a ouvertes. */
	let { tastings }: { tastings: readonly AttendedTasting[] } = $props();
</script>

{#snippet card({ title, date, detail, wines }: AttendedTasting)}
	<strong>{title}</strong>
	<span>{date}</span>
	<span class="row" aria-hidden="true">{#each wines as wine (wine.id)}<i><BottleStage {wine} /></i>{/each}</span>
	<span class="detail">{detail}</span>
{/snippet}

<section id="degustations">
	<h2>Mes dégustations</h2>
	<ul>
		{#each tastings as tasting (tasting.id)}
			<li>
				{#if tasting.href}<a href={tasting.href}>{@render card(tasting)}</a>
				{:else}<div>{@render card(tasting)}</div>{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	section {
		padding-top: 34px;
	}
	h2 {
		padding-inline: var(--gutter);
		font-size: 32px;
		letter-spacing: -0.035em;
	}
	ul {
		display: flex;
		gap: 4px;
		padding: 16px var(--gutter) 0;
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--gutter);
		scrollbar-width: none;
	}
	li {
		flex: none;
		scroll-snap-align: start;
	}
	/* Le billet incliné de la charte. */
	li > * {
		display: grid;
		grid-template-rows: auto auto 1fr auto;
		width: 262px;
		height: 236px;
		padding: 18px 34px 16px 26px;
		background: var(--veil);
		clip-path: polygon(18px 0, 100% 0, calc(100% - 18px) 100%, 0 100%);
	}
	strong {
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	span {
		font-size: 14px;
		font-weight: 600;
	}
	.row {
		display: flex;
		align-items: flex-end;
		gap: 5px;
		padding-block: 8px 12px;
	}
	.row i {
		height: 116px;
	}
	.detail {
		font: italic 400 16px/1.1 var(--font-accent);
	}
</style>
