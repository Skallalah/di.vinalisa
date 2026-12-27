<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { bottleFormats, capacityOf, computeExperience, findFormat, heightOf, type BottleFormat } from '#lib/domain/experience.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { link } from '#lib/paths.ts';

	/** Les huit formats, à l'échelle : ceux que j'ai passés, le mien, ceux qui m'attendent. */
	const { wines, notes } = $derived(notebookState);
	const { index: reached, progress } = $derived(findFormat(computeExperience(wines, notes, eveningHistory.results)));
	const parts = $derived([
		{ title: 'Mon niveau', formats: [bottleFormats[reached]], state: 'current' },
		{ title: 'Déjà passées', formats: bottleFormats.slice(0, reached), state: 'passed' },
		{ title: 'À venir', formats: bottleFormats.slice(reached + 1), state: 'coming' }
	]);
	const scale = 84;
	const bottle = link('/bottles/generique.webp');
</script>

<svelte:head><title>Mon niveau | Di.Vinalisa</title></svelte:head>

{#snippet row(format: BottleFormat, state: string)}
	<li class={state}>
		<span class="bottle" aria-hidden="true">
			{#if state === 'coming'}<i style:height="{heightOf(format) * scale}px" style:mask-image="url({bottle})"></i>
			{:else}<img src={bottle} alt="" style:height="{heightOf(format) * scale * (state === 'current' ? 1.6 : 1)}px" />{/if}
		</span>
		<span class="words">
			<strong>{format.name}</strong>
			<span>{capacityOf(format)}</span>
			{#if state === 'current'}<span class="bar" role="progressbar" aria-label="Vers le format suivant" aria-valuenow={Math.round(progress * 100)}><i style:width="{progress * 100}%"></i></span>{/if}
		</span>
		{#if state === 'passed'}<Icon name="check" />{/if}
	</li>
{/snippet}

<PageMood universe="account">
	<PlainHeader title="Mon niveau" lead="Tu grandis avec tes capsules, tes dégustations et tes fiches" back="/compte" backLabel="Mon compte" isIndex />
	{#each parts as { title, formats, state } (title)}
		{#if formats.length}
			<section>
				<h2 class={{ 'visually-hidden': state === 'current' }}>{title}</h2>
				<ul aria-label={title}>{#each formats as format (format.name)}{@render row(format, state)}{/each}</ul>
			</section>
		{/if}
	{/each}
</PageMood>

<style>
	section {
		padding: 0 var(--gutter) 44px;
	}
	h2 {
		padding-bottom: 8px;
		border-bottom: 2px solid var(--accent);
		font: 800 21px/1.2 var(--font-ui);
		letter-spacing: -0.01em;
	}
	li {
		display: grid;
		grid-template-columns: 84px 1fr auto;
		align-items: center;
		gap: 18px;
		padding-block: 16px;
		color: var(--accent);
	}
	li + li {
		border-top: 1px solid var(--rule);
	}
	.bottle {
		display: grid;
		justify-items: center;
	}
	img {
		width: auto;
		max-width: none;
		filter: drop-shadow(0 8px 8px rgb(60 25 15 / 0.28));
	}
	.bottle i {
		aspect-ratio: 361 / 1400;
		background: #cfc4bc;
		mask-size: 100% 100%;
	}
	.words {
		display: grid;
		gap: 4px;
		color: var(--color-ink);
	}
	strong {
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.035em;
	}
	.words > span {
		font-size: 15px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.current {
		grid-template-columns: 110px 1fr;
		padding-top: 0;
	}
	.current strong {
		font-size: clamp(44px, 14vw, 60px);
		color: var(--accent);
	}
	.words > .bar {
		height: 8px;
		margin-top: 12px;
		border-radius: 4px;
		overflow: hidden;
		background: var(--rule);
	}
	.bar i {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: linear-gradient(90deg, var(--color-wine), var(--color-terracotta));
	}
</style>
