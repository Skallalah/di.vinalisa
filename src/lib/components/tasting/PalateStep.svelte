<script lang="ts">
	import PalateDiagram from '#lib/components/PalateDiagram.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import type { Palate } from '#lib/domain/palate.ts';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import type { NoteEditor } from '#lib/state/note-editor.ts';

	let { editor }: { editor: NoteEditor } = $props();
	const draft = $derived(editor.current);
	let active = $state<keyof Palate>();
</script>

<svelte:head><title>La structure | Di.Vinalisa</title></svelte:head>

{#if draft}
<PageMood universe="tasting">
	<div class="screen">
		<header><TastingHeader main="La structure" sub="étire la goutte du doigt" /></header>
		<div class="stage">
			<PalateDiagram
				color={draft.color}
				palate={draft.palate}
				colorHex={computeRobeAppearance(draft.robe).colorHex}
				{active}
				onselect={(key) => (active = key)}
				onchange={(patch) => editor.setPalate(patch)}
			/>
		</div>
		<div class="footer"><TastingFooter /></div>
	</div>
</PageMood>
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
	.footer {
		position: relative;
		padding: 0 var(--gutter) 30px;
	}
</style>
