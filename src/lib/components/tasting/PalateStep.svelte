<script lang="ts">
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import PalateDiagram from '#lib/components/PalateDiagram.svelte';
	import ScaleSlider from '#lib/components/ScaleSlider.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import { robeMoods } from '#lib/design/palettes.ts';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import type { NoteEditor } from '#lib/state/note-editor.ts';

	let { editor }: { editor: NoteEditor } = $props();
	const draft = $derived(editor.current);
	const axes = $derived(palateAxes(draft?.color ?? 'red'));
	let activeKey = $state<keyof Palate>('body');
	const active = $derived(axes.find((axis) => axis.key === activeKey) ?? axes[0]);
</script>

<svelte:head><title>La bouche | Di.Vinalisa</title></svelte:head>

{#if draft}
	<div class="screen">
		<LivingGradient palette={robeMoods[draft.color].palette} />
		<header><TastingHeader main="La bouche" sub="étire la goutte du doigt" /></header>
		<div class="stage">
			<PalateDiagram
				color={draft.color}
				palate={draft.palate}
				colorHex={computeRobeAppearance(draft.robe).colorHex}
				active={active.key}
				onselect={(key) => (activeKey = key)}
				onchange={(patch) => editor.setPalate(patch)}
			/>
		</div>
		<div class="controls">
			<ScaleSlider
				label={active.label}
				lowLabel={active.lowLabel}
				highLabel={active.highLabel}
				value={draft.palate[active.key]}
				onchange={(value) => editor.setPalate({ [active.key]: value })}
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
	.controls {
		position: relative;
		padding: 0 var(--gutter) 30px;
	}
</style>
