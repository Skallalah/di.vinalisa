<script lang="ts">
	import { pointAt } from '#lib/domain/palate-shape.ts';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import PalateShape from './PalateShape.svelte';

	/** La goutte entourée du nom de ses sensations. Remplit son parent. Réglable avec `onchange`. */
	let {
		color,
		palate,
		colorHex,
		active,
		onselect,
		onchange
	}: {
		color: WineColor;
		palate: Palate;
		colorHex: string;
		active?: keyof Palate;
		onselect?: (key: keyof Palate) => void;
		onchange?: (patch: Partial<Palate>) => void;
	} = $props();

	const axes = $derived(palateAxes(color));
	let stage = $state({ width: 350, height: 400 });
	/** La goutte laisse la place des mots tout autour. */
	const size = $derived(Math.max(120, Math.min(stage.width - 110, stage.height - 84)));
	const labels = $derived(
		axes.map((axis, index) => {
			const tip = pointAt(index, axes.length, size / 2 + 18);
			if (Math.abs(tip.x) < 1) return { ...axis, ...tip, side: 0 };
			// Calé contre le bord de l'écran, le mot se décale en hauteur pour contourner la goutte.
			const side = Math.sign(tip.x);
			const width = axis.label.length * 9.5 + 10;
			const inner = Math.min(Math.abs(tip.x), stage.width / 2 - 10 - width);
			const clearance = Math.sqrt(Math.max(0, (size / 2 + 6) ** 2 - inner ** 2)) + 16;
			return { ...axis, x: side * inner, y: Math.sign(tip.y) * Math.max(Math.abs(tip.y), clearance), side };
		})
	);
</script>

<div class="stage" bind:clientWidth={stage.width} bind:clientHeight={stage.height}>
	<div class="drop" style:width="{size * 1.1}px" style:height="{size * 1.1}px">
		<PalateShape
			{color}
			{palate}
			{colorHex}
			{active}
			onchange={onchange &&
				((patch, key) => {
					onselect?.(key);
					onchange(patch);
				})}
		/>
	</div>
	<div class="words" role="group" aria-label="Sensations">
		{#each labels as { key, label, x, y, side } (key)}
			{@render word(key, label, `translate(${x}px, ${y}px) translate(${side * 50 - 50}%, -50%)`)}
		{/each}
	</div>
</div>

{#snippet word(key: keyof Palate, label: string, transform: string)}
	{#if onselect}
		<button aria-pressed={key === active} style:transform onclick={() => onselect(key)}>{label}</button>
	{:else}
		<span style:transform>{label}<b class="visually-hidden"> : {palate[key]} sur 5</b></span>
	{/if}
{/snippet}

<style>
	.stage {
		position: absolute;
		inset: 0;
	}
	.drop,
	.words {
		position: absolute;
		top: 50%;
		left: 50%;
	}
	.drop {
		translate: -50% -50%;
	}
	button,
	span {
		position: absolute;
		padding-inline: 5px;
		font: italic 400 21px/1 var(--font-accent);
		white-space: nowrap;
		color: var(--text-soft);
	}
	button {
		min-height: 44px;
	}
	button[aria-pressed='true'] {
		color: var(--color-wine);
		text-decoration: underline 2px;
		text-underline-offset: 5px;
	}
</style>
