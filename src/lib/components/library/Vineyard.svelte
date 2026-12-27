<script lang="ts">
	import { vineyardFigures, vineyardGrapes } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
	import ShareBars from '../guide/ShareBars.svelte';
</script>

<dl>
	{#each vineyardFigures as { value, label } (label)}<div><dd>{typeset(value)}</dd><dt>{label}</dt></div>{/each}
</dl>
<h2>Ses cépages</h2>
<ShareBars shares={vineyardGrapes} label="Cépages du vignoble français" colorOf={(name) => (name === 'Autres' ? 'rgb(255 255 255 / 0.45)' : 'var(--accent)')} />

<style>
	div {
		display: grid;
		grid-template-columns: 52% 1fr;
		align-items: baseline;
		padding-block: 14px;
		border-bottom: 1px solid var(--rule);
	}
	dd {
		font: 400 44px/1 var(--font-display);
		letter-spacing: -0.045em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
		color: var(--accent);
	}
	dt {
		order: 2;
		font-weight: 600;
		line-height: 1.25;
	}
	h2 {
		margin-top: 20px;
		font-size: 31px;
		letter-spacing: -0.03em;
	}
</style>
