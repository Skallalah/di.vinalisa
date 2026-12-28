<script lang="ts">
	import { aromaFamiliesOf } from '#lib/domain/aromas.ts';
	import { tasteColor } from '#lib/state/taste-color.svelte.ts';
	import AromaIcon from '../AromaIcon.svelte';
	import ColorSwitch from '../ColorSwitch.svelte';
	import Band from './Band.svelte';

	/** Tous les arômes de « Noter un vin », avec les mêmes dessins et les mêmes catégories. */
</script>

<ColorSwitch bind:color={tasteColor.current} of="wines" />
{#each aromaFamiliesOf(tasteColor.current) as { label, aromas } (label)}
	<Band title={label}>
		<ul aria-label={label}>{#each aromas as { id, label } (id)}<li><i><AromaIcon {id} /></i>{label}</li>{/each}</ul>
	</Band>
{/each}

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 20px 4px;
		margin-inline: -10px;
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 8px;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.15;
		text-align: center;
	}
	i {
		width: 58px;
		height: 58px;
	}
</style>
