<script lang="ts">
	import { aromaFamilies } from '#lib/domain/aromas.ts';
	import AromaTile from '../AromaTile.svelte';
	import Steps from './Steps.svelte';

	/** D'abord la famille, ensuite l'arôme : la fiche se parcourt comme on sent un vin. */
	let index = $state(0);
	let picked = $state('');
	const family = $derived(aromaFamilies[index]);
</script>

<Steps
	label="Famille d’arômes"
	options={aromaFamilies.map(({ label }) => label)}
	value={index}
	onchange={(next) => ((index = next), (picked = ''))}
/>
<p aria-live="polite">{family.label}{picked ? `, plutôt ${picked.toLowerCase()}` : '. Et plus précisément ?'}</p>
<ul>
	{#each family.aromas as { id, label, colorHex } (id)}
		<li><AromaTile {id} {label} {colorHex} isChosen={picked === label} ontoggle={() => (picked = label)} /></li>
	{/each}
</ul>

<style>
	p {
		min-height: 64px;
		font: 400 30px/1.08 var(--font-display);
		letter-spacing: -0.02em;
		text-align: center;
		text-wrap: balance;
	}
	ul {
		--icon-size: 92px;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 16px 6px;
		min-height: 300px;
	}
	li {
		flex: 0 0 31%;
		display: grid;
		align-content: start;
		text-align: center;
	}
</style>
