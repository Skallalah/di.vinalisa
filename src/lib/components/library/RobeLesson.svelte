<script lang="ts">
	import { robeMoods } from '#lib/design/palettes.ts';
	import type { Robe, Scale } from '#lib/domain/robe.ts';
	import HuePicker from '../HuePicker.svelte';
	import ScaleSlider from '../ScaleSlider.svelte';
	import WineGlass from '../WineGlass.svelte';
	import Steps from './Steps.svelte';

	/** Un verre à manipuler : chaque critère se règle et se voit aussitôt. */
	const criteria = [
		{ key: 'hue', label: 'Teinte', text: 'Nomme la couleur. Regarde le bord du vin, là où il est le plus fin.' },
		{ key: 'intensity', label: 'Intensité', text: 'La robe est-elle pâle ou profonde ?', low: 'Pâle', high: 'Profonde' },
		{ key: 'clarity', label: 'Limpidité', text: 'Vois-tu nettement à travers ?', low: 'Trouble', high: 'Limpide' },
		{ key: 'viscosity', label: 'Larmes', text: 'Elles glissent sur la paroi. Elles ne mesurent ni l’alcool ni le sucre.', low: 'Rares', high: 'Nombreuses' }
	] as const;

	let index = $state(0);
	let robe = $state<Robe>({ hue: 'rubis', intensity: 3, clarity: 5, viscosity: 3 });
	let glass = $state<WineGlass>();
	const criterion = $derived(criteria[index]);

	function choose(next: number) {
		index = next;
		// Les larmes ne se voient que sur une paroi mouillée.
		if (criteria[next].key === 'viscosity') glass?.swirl();
	}
	function change(value: Scale) {
		if (criterion.key === 'hue') return;
		robe[criterion.key] = value;
		if (criterion.key === 'viscosity') glass?.swirl();
	}
</script>

<div class="glass">
	<WineGlass bind:this={glass} {robe} mood={robeMoods.red} framing={{ x: 0.5, y: 0.5, width: 262 }} />
</div>
<Steps label="Critère à observer" options={criteria.map(({ label }) => label)} value={index} onchange={choose} />
<p aria-live="polite">{criterion.text}</p>
<div class="setting">
	{#if criterion.key === 'hue'}
		<HuePicker color="red" value={robe.hue} onchange={(hue) => (robe.hue = hue)} />
	{:else}
		<ScaleSlider label={criterion.label} lowLabel={criterion.low} highLabel={criterion.high} value={robe[criterion.key]} onchange={change} />
	{/if}
</div>

<style>
	.glass {
		position: relative;
		height: 420px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 14%, #000 82%, transparent);
	}
	p {
		min-height: 62px;
		font: 400 25px/1.2 var(--font-display);
		text-align: center;
		text-wrap: balance;
	}
	.setting {
		min-height: 92px;
	}
</style>
