<script lang="ts">
	import FinishCurve from '#lib/components/FinishCurve.svelte';
	import FinishLength from '#lib/components/FinishLength.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import type { NoteEditor } from '#lib/state/note-editor.ts';

	let { editor }: { editor: NoteEditor } = $props();
	const draft = $derived(editor.current);
</script>

<svelte:head><title>La longueur | Di.Vinalisa</title></svelte:head>

{#if draft}
	<div class="screen">
		<header><TastingHeader main="La longueur" sub="ce qui reste après la gorgée" /></header>
		<div class="length"><FinishLength finish={draft.finish} /></div>
		<div class="chart">
			<span class="axis">Intensité</span>
			<FinishCurve
				finish={draft.finish}
				colorHex={computeRobeAppearance(draft.robe).colorHex}
				onchange={(finish) => editor.setFinish(finish)}
			/>
		</div>
		<p class="unit">secondes après avoir avalé</p>
		<div class="footer"><TastingFooter /></div>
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
		--color-paper: var(--studio);
		background: var(--studio);
	}
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	.length {
		position: relative;
		margin-inline: var(--gutter);
		padding: clamp(14px, 3svh, 34px) 0 6px;
		border-bottom: 1px solid var(--grey-3);
		margin-bottom: 24px;
	}
	.chart {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.axis,
	.unit {
		font: italic 400 17px/1 var(--font-accent);
		color: var(--text-soft);
	}
	.axis {
		position: absolute;
		top: -18px;
		right: var(--gutter);
	}
	.unit {
		position: relative;
		padding: 0 var(--gutter);
		text-align: center;
	}
	.footer {
		position: relative;
		padding: 6px var(--gutter) 30px;
	}
</style>
