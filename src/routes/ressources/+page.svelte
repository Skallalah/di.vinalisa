<script lang="ts">
	import TitleBand from '#lib/components/TitleBand.svelte';
	import GazetteLogo from '#lib/components/gazette/GazetteLogo.svelte';
	import { universes, type Universe } from '#lib/design/universes.ts';
	import { sections } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';

	/** Le sommaire est la légende de l'app : une catégorie de la charte par bandeau, dans sa couleur exacte. */
	const bands: readonly { slug: string; href: string; title: string; universe: Universe }[] = [
		...sections.map(({ slug, title, universe }) => ({ slug, title, universe, href: `/ressources/rubrique/${slug}` })),
		{ slug: 'quiz', title: 'Quiz', universe: 'quiz', href: '/ressources/quiz' },
		{ slug: 'gazette', title: 'La Gazette', universe: 'gazette', href: '/ressources/gazette' }
	];
	const inWine: readonly Universe[] = ['learn'];
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<TitleBand main="Les ressources" />
	<nav aria-label="Rubriques">
		{#each bands as { slug, href, title, universe }, index (slug)}
			<a
				class={[slug, { mirrored: index % 2 }]}
				href={link(href)}
				data-band={slug}
				style:--ground={universes[universe].palette[0]}
				style:color={inWine.includes(universe) ? 'var(--color-wine)' : '#fff'}
			>
				{#if slug === 'gazette'}<GazetteLogo />{:else}<strong>{title}</strong>{/if}
			</a>
		{/each}
	</nav>
</div>

<style>
	.screen {
		--title: var(--color-wine);
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--tab-bar-height));
		min-height: 560px;
		background: var(--color-paper);
		/* Le bandeau de reprise flotte sur la dernière image ; le texte reste au-dessus. */
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
	}
	nav {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	/*
	 * Tout est posé dès l'arrivée ; seul le bandeau touché répond.
	 * Des bandeaux inclinés, chacun recouvrant un peu le précédent. Le titre se tient du côté le plus haut : à droite, puis à gauche.
	 */
	a {
		--slant: 16px;
		position: relative;
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-end;
		padding-inline: var(--gutter);
		margin-top: calc(-1 * var(--slant));
		overflow: clip;
		background: var(--ground);
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	.mirrored {
		align-items: flex-start;
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	a:active {
		scale: 0.985;
	}
	a:focus-visible {
		outline-color: currentColor;
		outline-offset: -8px;
	}
	strong {
		font: 400 clamp(36px, 11.500vw, 50px) / 1 var(--font-display);
		letter-spacing: -0.04em;
	}
	/* Le noir et le logo suffisent : c'est l'autre support, pas une rubrique de plus. */
	.gazette {
		align-items: center;
		background: #000;
		/* Le noir passe derrière le bandeau de reprise, le logo reste au-dessus. */
		padding-bottom: calc(var(--bottom-height) - var(--tab-bar-height));
	}
	.gazette :global(.logo) {
		font-size: clamp(26px, 7.8vw, 34px);
		text-align: center;
	}
	@media (max-height: 720px) {
		/* Le bouton « + » dépasse de la barre : le logo se tient au-dessus. */
		.gazette {
			padding-bottom: calc(var(--bottom-height) - var(--tab-bar-height) + 12px);
		}
		strong {
			font-size: 33px;
		}
	}
</style>
