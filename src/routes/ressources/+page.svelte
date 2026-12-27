<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import { universes, type Universe } from '#lib/design/universes.ts';
	import { anecdotes } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { sections } from '#lib/domain/library.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';

	/** Le sommaire est la légende de l'app : une catégorie de la charte par bandeau, dans sa couleur exacte. */
	const bands: readonly { slug: string; href: string; title: string; subtitle: string; universe: Universe }[] = [
		...sections.map(({ slug, title, subtitle, universe }) => ({ slug, title, subtitle, universe, href: `/ressources/rubrique/${slug}` })),
		{ slug: 'quiz', title: 'Quiz', subtitle: 'cinq questions sur tes bouteilles', universe: 'quiz', href: '/ressources/quiz' },
		{ slug: 'gazette', title: 'La Gazette', subtitle: 'les dégustations, racontées', universe: 'gazette', href: '/ressources/gazette' }
	];
	const wine = findWine('creisses')!;
	const mystery = findWine('arbois')!;
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<header><BrandTitle main="Les ressources" /></header>
	<nav aria-label="Rubriques">
		{#each bands as { slug, href, title, subtitle, universe }, index (slug)}
			<a
				class={[slug, { mirrored: index % 2 }]}
				{href}
				data-band={slug}
				style:color={universes[universe].textColor}
				style:--ground={universes[universe].palette[0]}
				style:--title={universes[universe].isDark ? '#fff' : universe === 'quiz' ? 'currentColor' : 'var(--color-wine)'}
				style:--order={index}
			>
				<div class="visual" aria-hidden="true">
					{#if slug === 'apprendre'}<img class="glass" src="/robes/rubis.webp" alt="" />
					{:else if slug === 'deguster'}<img class="grape" src="/grapes/pinot-noir.webp" alt="" />
					{:else if slug === 'boire'}<div class="bottle"><BottleStage {wine} /></div>
					{:else if slug === 'fun-facts'}<b>{typeset(anecdotes[0].figure)}</b>
					{:else if slug === 'quiz'}<div class="bottle hidden"><BottleStage wine={mystery} /></div>
					{:else}<img class="scenery" src="/gazette/degustation-3.jpg" alt="" decoding="async" />{/if}
				</div>
				<strong>{title}</strong><span>{subtitle}</span>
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
	header {
		padding: calc(24px + env(safe-area-inset-top)) var(--gutter) 14px;
	}
	header :global(.main) {
		white-space: nowrap;
		font-size: min(11vw, 50px);
	}
	nav {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	/* Des bandeaux inclinés, chacun recouvrant un peu le précédent, comme dans les actus. */
	a {
		--slant: 16px;
		position: relative;
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: calc(var(--slant) - 4px) var(--gutter) 0;
		margin-top: calc(-1 * var(--slant));
		overflow: clip;
		background: var(--ground);
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
		transition: scale var(--motion-base) var(--motion-ease-out);
		animation: arrive var(--motion-slow) calc(var(--order) * 60ms) var(--motion-ease-out) backwards;
	}
	.mirrored {
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	a:first-child {
		margin-top: 0;
	}
	a:active {
		scale: 0.97;
	}
	a:focus-visible {
		outline-color: currentColor;
		outline-offset: -8px;
	}
	strong,
	span {
		position: relative;
		z-index: 1;
	}
	strong {
		font: 400 clamp(32px, 10vw, 44px) / 0.95 var(--font-display);
		letter-spacing: -0.04em;
		color: var(--title);
	}
	span {
		margin-top: 4px;
		font: italic 400 17px/1.15 var(--font-accent);
	}
	.visual {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.visual > * {
		position: absolute;
		transition: rotate var(--motion-slow) var(--motion-spring), scale var(--motion-slow) var(--motion-spring);
		animation: drop var(--motion-reveal) calc(var(--order) * 80ms) var(--motion-spring) backwards;
	}
	/* L'objet déborde du bandeau : on n'en voit que le caractère. */
	.bottle {
		top: 14px;
		right: 66px;
		height: 270px;
		rotate: 16deg;
	}
	/* La bouteille mystère du quiz : sa silhouette, rien de plus. */
	.hidden {
		filter: brightness(0);
		rotate: -12deg;
	}
	.glass {
		top: 6px;
		right: 22px;
		width: 158px;
		max-width: none;
		rotate: -90deg;
		mix-blend-mode: multiply;
	}
	.grape {
		top: 6px;
		right: 14px;
		height: 165%;
		rotate: 8deg;
		filter: drop-shadow(0 14px 16px rgb(0 0 0 / 0.45));
	}
	.visual b {
		top: 50%;
		right: 12px;
		translate: 0 -46%;
		font: 400 80px/0.8 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
		color: rgb(255 255 255 / 0.38);
	}
	a:active .bottle {
		rotate: 6deg;
	}
	a:active .glass {
		rotate: -102deg;
	}
	a:active .grape {
		rotate: -4deg;
	}
	.gazette {
		/* La photo passe derrière le bandeau de reprise, le texte reste au-dessus. */
		padding-bottom: calc(var(--bottom-height) - var(--tab-bar-height));
	}
	.scenery {
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 62%;
	}
	.gazette .visual::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(80deg, #000 34%, rgb(0 0 0 / 0.62) 62%, rgb(0 0 0 / 0.2));
	}
	@media (max-height: 720px) {
		header {
			padding-top: calc(16px + env(safe-area-inset-top));
			padding-bottom: 8px;
		}
		strong {
			font-size: 29px;
		}
		span {
			margin-top: 1px;
			font-size: 15px;
		}
		.visual b {
			font-size: 62px;
		}
	}
	/* L'arrivée glisse de côté : la Gazette ne passe jamais sous la barre d'onglets. */
	@keyframes arrive {
		from {
			opacity: 0;
			translate: -34px 0;
		}
	}
	@keyframes drop {
		from {
			opacity: 0;
			translate: 40px 30px;
		}
	}
</style>
