<script lang="ts">
	import { describeFinish, finishLength, finishSeconds, type Finish } from '#lib/domain/finish.ts';

	/** La durée lue sur la courbe, en grand. */
	let { finish }: { finish: Finish } = $props();

	const seconds = $derived(finishLength(finish));
</script>

<p data-finish-length>
	<strong>{seconds}{seconds === finishSeconds.at(-1) ? '+' : ''}</strong>
	<span>{seconds > 1 ? 'secondes' : 'seconde'}<br /><em>{describeFinish(seconds)}</em></span>
</p>

<style>
	p {
		display: flex;
		align-items: flex-end;
		gap: 12px;
	}
	strong {
		font: 400 108px/0.72 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums tabular-nums;
	}
	span {
		font-weight: 700;
		line-height: 1.2;
	}
	em {
		font: italic 400 27px/1 var(--font-accent);
		color: var(--color-wine);
	}
</style>
