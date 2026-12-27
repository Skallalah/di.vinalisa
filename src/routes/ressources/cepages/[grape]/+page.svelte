<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import GrapeLesson from '#lib/components/library/GrapeLesson.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { grape } = $derived(data);
</script>

<svelte:head><title>{grape.name} | Di.Vinalisa</title></svelte:head>

<PageMood mood={wineMoods[grape.color]}>
	{#key grape.slug}
		<PlainHeader title={grape.name} lead={grape.profile?.lead ?? `Un raisin ${grape.color === 'red' ? 'noir' : 'blanc'}.`} back="/ressources/cepages" backLabel="Retour aux cépages" />
		{#if grape.profile}
			<img src="/grapes/{grape.slug}.webp" alt="Une grappe de {grape.name}" />
			<p>{grape.profile.rank}</p>
		{/if}
		<div class="body"><GrapeLesson {grape} /></div>
		{#if grape.profile}<p class="source">Source : publications Di.Vinalisa, p. {grape.color === 'white' ? '20 et 27' : '41 et 47'}</p>{/if}
	{/key}
</PageMood>

<style>
	img {
		height: min(300px, 36svh);
		margin-inline: auto;
		object-fit: contain;
		animation: hang var(--motion-reveal) var(--motion-spring);
		transform-origin: 50% 0;
	}
	p {
		padding: 16px var(--gutter) 0;
		font-weight: 700;
		text-align: center;
		color: var(--text-soft);
	}
	.body {
		display: grid;
		gap: 14px;
		padding: 28px var(--gutter) 40px;
	}
	.body > :global(*) {
		min-width: 0;
	}
	.source {
		padding-bottom: 28px;
		font-size: 13px;
		font-weight: 500;
		text-align: left;
		color: var(--text-soft);
	}
	@keyframes hang {
		from {
			opacity: 0;
			transform: rotate(-7deg) scale(0.92);
		}
	}
</style>
