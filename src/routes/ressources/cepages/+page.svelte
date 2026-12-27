<script lang="ts" module>
	/** On retrouve la liste comme on l'a laissée. */
	let lastColor = 0;
</script>

<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import Steps from '#lib/components/library/Steps.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { grapes } from '#lib/domain/grapes.ts';

	const documented = grapes.filter(({ profile }) => profile);
	let color = $state(lastColor);
	const others = $derived(grapes.filter((grape) => !grape.profile && grape.color === (color ? 'white' : 'red')));
</script>

<svelte:head><title>Les cépages | Di.Vinalisa</title></svelte:head>

<!-- La couleur du raisin choisi donne son ambiance à la page. -->
<PageMood mood={color ? wineMoods.white : wineMoods.red}>
	<PlainHeader isIndex title="Les cépages" lead="deux portraits, les autres à venir" back="/ressources/rubrique/decouvrir" backLabel="Retour à Découvrir" />
	<ul class="portraits">
		{#each documented as { slug, name } (slug)}
			<li><a href="/ressources/cepages/{slug}"><img src="/grapes/{slug}.webp" alt="" /><strong>{name}</strong></a></li>
		{/each}
	</ul>
	<div class="others">
		<Steps label="Couleur du raisin" options={['Raisins noirs', 'Raisins blancs']} value={color} onchange={(next) => (color = lastColor = next)} />
		<ul aria-label="Les autres cépages">
			{#each others as { slug, name } (slug)}<li><a href="/ressources/cepages/{slug}">{name}</a></li>{/each}
		</ul>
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
	.others ul {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 20px;
		margin-top: 12px;
	}
	.others a {
		display: flex;
		align-items: center;
		height: 100%;
		min-height: 48px;
		border-bottom: 1px solid var(--rule);
		font: 400 18.500px/1.15 var(--font-display);
		color: var(--text-soft);
	}
</style>
