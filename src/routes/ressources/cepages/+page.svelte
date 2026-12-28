<script lang="ts" module>
	import type { WineColor } from '#lib/domain/wine.ts';

	/** On retrouve la liste comme on l'a laissée. */
	let lastColor: WineColor = 'red';
</script>

<script lang="ts">
	import GrapeBunch from '#lib/components/GrapeBunch.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { grapes } from '#lib/domain/grapes.ts';
	import { grapeProgress } from '#lib/domain/progress.ts';
	import { link } from '#lib/paths.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const documented = grapes.filter(({ profile }) => profile);
	let color = $state(lastColor);
	const progress = $derived(grapeProgress(notebookState.wines));
	/** Tous de la même taille : ici, on cherche un cépage, on ne les compare pas. */
	const bunches = $derived({ red: [...progress.red.tasted, ...progress.red.others], white: [...progress.white.tasted, ...progress.white.others] });
</script>

<svelte:head><title>Les cépages | Di.Vinalisa</title></svelte:head>

<PageMood universe="taste">
	<PlainHeader isIndex title="Les cépages" lead="leurs régions et leurs arômes" back="/ressources/rubrique/deguster" backLabel="Retour à Déguster" />
	<ul class="portraits">
		{#each documented as { slug, name } (slug)}
			<li><a href={link(`/ressources/cepages/${slug}`)}><img src={link(`/grapes/${slug}.webp`)} alt="" /><strong>{name}</strong></a></li>
		{/each}
	</ul>
	<div class="others">
		<h2>Tous les cépages</h2>
		<GrapeBunch grapes={bunches} bind:color={() => color, (next) => (color = lastColor = next)} />
	</div>
</PageMood>

<style>
	.portraits {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
		padding-inline: var(--gutter);
	}
	.portraits a {
		display: grid;
		justify-items: center;
		padding: 18px 10px 20px;
		background: var(--veil);
		clip-path: polygon(0 16px, 100% 0, 100% calc(100% - 16px), 0 100%);
	}
	img {
		height: 190px;
		object-fit: contain;
		transition: scale var(--motion-slow) var(--motion-spring);
	}
	.portraits a:active img {
		scale: 1.06;
	}
	strong {
		margin-top: 10px;
		font: 400 26px/1.1 var(--font-display);
		letter-spacing: -0.025em;
	}
	.others {
		padding: 26px var(--gutter) 40px;
	}
	h2 {
		margin-bottom: 20px;
		font-size: 34px;
		letter-spacing: -0.035em;
	}
</style>
