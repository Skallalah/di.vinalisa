<script lang="ts">
	import { pointAt } from '#lib/domain/palate-shape.ts';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import type { Scale } from '#lib/domain/robe.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import PalateShape from './PalateShape.svelte';

	/**
	 * La goutte entourée du nom de ses sensations. Remplit son parent.
	 * Avec `onselect` seul, les mots se touchent et la goutte se regarde.
	 * Réglable avec `onchange` : au doigt sur la goutte, ou au clavier sur chaque mot, qui porte un curseur invisible.
	 */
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
	const size = $derived(Math.max(120, Math.min(stage.width - 84, stage.height - 120)));
	const labels = $derived(
		axes.map((axis, index) => {
			const tip = pointAt(index, axes.length, size / 2 + 26);
			if (Math.abs(tip.x) < 1) return { ...axis, ...tip, side: 0 };
			// Calé contre le bord de l'écran, le mot se décale en hauteur pour contourner la goutte.
			const side = Math.sign(tip.x);
			// À mi-hauteur, deux mots se font face : la même mesure les garde alignés.
			const width = Math.abs(tip.y) < 1 ? 78 : axis.label.length * 9.5 + 10;
			const inner = Math.min(Math.abs(tip.x), stage.width / 2 - 10 - width);
			const clearance = Math.sqrt(Math.max(0, (size / 2 + 14) ** 2 - inner ** 2)) + 16;
			return { ...axis, x: side * inner, y: (tip.y > -1 ? 1 : -1) * Math.max(Math.abs(tip.y), clearance), side };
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
	{#if onchange}
		<label class={{ active: key === active }} style:transform>
			{label}
			<input
				class="visually-hidden"
				type="range"
				min="1"
				max="5"
				value={palate[key]}
				aria-label={label}
				aria-valuetext="{palate[key]} sur 5"
				onfocus={() => onselect?.(key)}
				onclick={() => onselect?.(key)}
				oninput={(event) => onchange({ [key]: Number(event.currentTarget.value) as Scale })}
			/>
		</label>
	{:else if onselect}
		<button aria-pressed={key === active} style:transform onclick={() => onselect(key)}>{label}<b class="visually-hidden"> : {palate[key]} sur 5</b></button>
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
	label,
	button,
	span {
		position: absolute;
		padding-inline: 5px;
		font: italic 400 21px/1 var(--font-accent);
		white-space: nowrap;
		color: var(--text-soft);
	}
	label {
		display: grid;
		align-items: center;
		min-height: 44px;
		cursor: pointer;
		transition: color var(--motion-fast);
	}
	.active {
		color: var(--accent);
	}
	button {
		min-height: 44px;
		transition: color var(--motion-fast);
	}
	/* Le filet dit que le mot se touche ; plein, qu'il est choisi. */
	button::after {
		content: '';
		position: absolute;
		inset: auto 6px 5px;
		height: 1.5px;
		background: currentColor;
		opacity: 0.5;
		transform: skewX(-24deg);
	}
	[aria-pressed='true'] {
		color: #fff;
	}
	[aria-pressed='true']::after {
		height: 3px;
		opacity: 1;
	}
	label:has(:focus-visible) {
		outline: 3px solid currentColor;
	}
</style>
