<script lang="ts">
	import { toPercent, type RegionProgress } from '#lib/domain/progress.ts';
	import BackButton from '../BackButton.svelte';
	import CompletionMap from './CompletionMap.svelte';

	/** L'ouverture d'un lieu : son nom, ce que j'en ai goûté, sa carte. Plus on descend, plus elle se resserre. */
	let {
		title,
		lead,
		back,
		backLabel,
		progress,
		names,
		tasted,
		total
	}: {
		title: string;
		lead: string;
		back: string;
		backLabel: string;
		progress: RegionProgress;
		names?: readonly string[];
		/** Absents : une appellation, goûtée ou non. */
		tasted?: number;
		total?: number;
	} = $props();

	const letters = $derived(Math.max(...title.split(/[\s-]/).map((word) => word.length), 6));
	const percent = $derived(toPercent(tasted ?? 0, total ?? 0));
</script>

<header>
	<BackButton href={back} label={backLabel} />
	<h1 style:--letters={letters}>{title}</h1>
	<p class="lead">{lead}</p>
	{#if total}
		<p class="score">
			<b>{percent}&nbsp;%</b><span>{tasted || 'Aucune'} appellation{(tasted ?? 0) > 1 ? 's' : ''} sur {total}</span>
		</p>
	{/if}
	<div class="map"><CompletionMap regions={[progress]} region={progress.name} {names} /></div>
</header>

<style>
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 0;
		background: var(--color-linen);
	}
	header > :global(a) {
		margin: 0 0 22px -10px;
	}
	h1 {
		font-size: min(68px, 17vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
		line-height: 0.92;
		letter-spacing: -0.045em;
		color: var(--title);
		overflow-wrap: break-word;
	}
	.lead {
		margin-top: 12px;
		font: italic 400 21px/1.2 var(--font-accent);
	}
	.score {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin-top: 20px;
		font-weight: 700;
	}
	b {
		font: 400 60px/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		color: var(--accent);
	}
	/* La carte occupe toute la largeur et se perd dans le lin. */
	.map {
		height: 270px;
		margin: 8px calc(-1 * var(--gutter)) 0;
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 14%, #000 88%, transparent);
	}
</style>
