<script lang="ts">
	import { describeFinish, finishFromLength, finishLength, type Finish } from '#lib/domain/finish.ts';
	import { neutralPalate, palateAxes, type Palate } from '#lib/domain/palate.ts';
	import FinishCurve from '../FinishCurve.svelte';
	import PalateDiagram from '../PalateDiagram.svelte';

	/** La forme d'un vin, puis sa durée. Les deux se déplacent du doigt. */
	const meanings: Record<keyof Palate, string> = {
		body: 'La place que prend le vin en bouche.',
		tannins: 'Ils assèchent la langue et les gencives.',
		alcohol: 'Une sensation de chaleur.',
		acidity: 'Elle fait saliver.',
		sugar: 'La douceur sur la langue.'
	};
	let palate = $state<Palate>({ ...neutralPalate });
	let active = $state<keyof Palate>('acidity');
	let finish = $state.raw<Finish>(finishFromLength(4));
	const axis = $derived(palateAxes('red').find(({ key }) => key === active)!);
	const seconds = $derived(finishLength(finish));
</script>

<div class="shape">
	<PalateDiagram
		color="red"
		{palate}
		colorHex="#913438"
		{active}
		onselect={(key) => (active = key)}
		onchange={(patch) => (palate = { ...palate, ...patch })}
	/>
</div>
<p aria-live="polite"><strong>{axis.label}</strong>{meanings[active]}</p>
<h2>{seconds} secondes</h2>
<p class="length">Une finale {describeFinish(seconds).toLowerCase()}. Déplace les cercles pour en changer.</p>
<div class="curve"><FinishCurve {finish} colorHex="#913438" onchange={(next) => (finish = next)} /></div>

<style>
	.shape {
		position: relative;
		height: 400px;
		margin-inline: calc(-1 * var(--gutter));
	}
	.curve {
		position: relative;
		height: 270px;
		margin-inline: calc(-1 * var(--gutter));
	}
	p {
		font-size: 18px;
		text-align: center;
	}
	strong {
		display: block;
		font: 400 38px/1 var(--font-display);
		letter-spacing: -0.03em;
	}
	h2 {
		margin-top: 34px;
		font-size: clamp(40px, 12vw, 54px);
		line-height: 0.9;
		letter-spacing: -0.045em;
		text-align: center;
		font-variant-numeric: lining-nums;
	}
	.length {
		font: italic 400 21px/1.2 var(--font-accent);
	}
</style>
