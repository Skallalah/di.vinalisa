<script lang="ts">
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import PalateShape from '#lib/components/PalateShape.svelte';
	import ScaleSlider from '#lib/components/ScaleSlider.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import { robeMoods } from '#lib/design/palettes.ts';
	import { pointAt } from '#lib/domain/palate-shape.ts';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';

	const draft = $derived(draftState.current);
	const axes = $derived(palateAxes(draft?.color ?? 'red'));
	let activeKey = $state<keyof Palate>('body');
	const active = $derived(axes.find((axis) => axis.key === activeKey) ?? axes[0]);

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

<svelte:head><title>La bouche | Di.Vinalisa</title></svelte:head>

{#if draft}
	<div class="screen">
		<LivingGradient palette={robeMoods[draft.color].palette} />
		<header><TastingHeader main="La bouche" sub="étire la goutte du doigt" /></header>
		<div class="stage" bind:clientWidth={stage.width} bind:clientHeight={stage.height}>
			<div class="drop" style:width="{size * 1.1}px" style:height="{size * 1.1}px">
				<PalateShape
					color={draft.color}
					palate={draft.palate}
					colorHex={computeRobeAppearance(draft.robe).colorHex}
					active={active.key}
					onchange={(patch, key) => {
						activeKey = key;
						draftState.setPalate(patch);
					}}
				/>
			</div>
			<div role="group" aria-label="Sensations">
				{#each labels as { key, label, x, y, side } (key)}
					<button
						aria-pressed={key === active.key}
						style:transform="translate({x}px, {y}px) translate({side * 50 - 50}%, -50%)"
						onclick={() => (activeKey = key)}
					>
						{label}
					</button>
				{/each}
			</div>
		</div>
		<div class="controls">
			<ScaleSlider
				label={active.label}
				lowLabel={active.lowLabel}
				highLabel={active.highLabel}
				value={draft.palate[active.key]}
				onchange={(value) => draftState.setPalate({ [active.key]: value })}
			/>
			<TastingFooter />
		</div>
	</div>
{/if}

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--bottom-height));
		min-height: 500px;
		overflow: hidden;
	}
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	.stage {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.drop {
		position: absolute;
		top: 50%;
		left: 50%;
		translate: -50% -50%;
	}
	[role='group'] {
		position: absolute;
		top: 50%;
		left: 50%;
	}
	button {
		position: absolute;
		min-height: 44px;
		padding-inline: 5px;
		font: italic 400 21px/1 var(--font-accent);
		white-space: nowrap;
		color: var(--text-soft);
	}
	button[aria-pressed='true'] {
		color: var(--color-wine);
		text-decoration: underline 2px;
		text-underline-offset: 5px;
	}
	.controls {
		position: relative;
		padding: 0 var(--gutter) 30px;
	}
</style>
