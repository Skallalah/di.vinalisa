<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import GazetteLogo from '#lib/components/gazette/GazetteLogo.svelte';
	import { universes, type Universe } from '#lib/design/universes.ts';
	import { anecdotes } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { sections } from '#lib/domain/library.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';
	import { link } from '#lib/paths.ts';

	/** Le sommaire est la légende de l'app : une catégorie de la charte par bandeau, dans sa couleur exacte. */
	const bands: readonly { slug: string; href: string; title: string; subtitle: string; universe: Universe }[] = [
		...sections.map(({ slug, title, subtitle, universe }) => ({ slug, title, subtitle, universe, href: `/ressources/rubrique/${slug}` })),
		{ slug: 'quiz', title: 'Quiz', subtitle: 'choisis tes thèmes', universe: 'quiz', href: '/ressources/quiz' },
		{ slug: 'gazette', title: 'La Gazette', subtitle: 'carnets et numéros', universe: 'gazette', href: '/ressources/gazette' }
	];
	const wine = findWine('creisses')!;
	const mystery = findWine('arbois')!;
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<!-- Le dégradé du logo ouvre la page : la marque d'abord, les six catégories ensuite. -->
	<header><BrandTitle main="Les ressources" /></header>
	<nav aria-label="Rubriques">
		{#each bands as { slug, href, title, subtitle, universe }, index (slug)}
			<a
				class={[slug, { mirrored: index % 2 }]}
				href={link(href)}
				data-band={slug}
				style:color={universes[universe].textColor}
				style:--ground={universes[universe].palette[0]}
				style:--title={universes[universe].isDark ? '#fff' : universe === 'quiz' ? 'currentColor' : 'var(--color-wine)'}
			>
				<div class="visual" aria-hidden="true">
					{#if slug === 'apprendre'}<img class="glass" src={link('/robes/rubis.webp')} alt="" />
					{:else if slug === 'deguster'}<img class="grape" src={link('/grapes/pinot-noir.webp')} alt="" />
					{:else if slug === 'boire'}<div class="bottle"><BottleStage {wine} /></div>
					{:else if slug === 'fun-facts'}<b>{typeset(anecdotes[0].date)}</b>
					{:else if slug === 'quiz'}<div class="bottle hidden"><BottleStage wine={mystery} /></div>{/if}
				</div>
				{#if slug === 'gazette'}<GazetteLogo />
				{:else}<strong>{title}</strong><span>{subtitle}</span>{/if}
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
		--title: #fff;
		position: relative;
		padding: calc(34px + env(safe-area-inset-top)) var(--gutter) 38px;
		/* Les taches floues du logo, immobiles : terre cuite, bordeaux et brun, une pointe de gris. */
		background:
			radial-gradient(46% 120% at 4% 0%, var(--color-wine) 12%, transparent),
			radial-gradient(34% 110% at 78% 4%, var(--color-wine) 8%, transparent),
			radial-gradient(40% 130% at 48% 108%, #8d2f2c 6%, transparent),
			radial-gradient(26% 80% at 98% 62%, #a39a96 4%, transparent),
			radial-gradient(40% 90% at 40% 0%, var(--color-brown) 20%, transparent),
			var(--color-terracotta);
	}
	header :global(.main) {
		white-space: nowrap;
		font-size: min(11.1vw, 52px);
	}
	nav {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	/* Tout est posé dès l'arrivée ; seul le bandeau touché répond. */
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
	}
	.mirrored {
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	a:active {
		scale: 0.985;
	}
	a:focus-visible {
		outline-color: currentColor;
		outline-offset: -8px;
	}
	a > strong,
	a > span {
		position: relative;
		z-index: 1;
	}
	a > strong {
		font: 400 clamp(32px, 10vw, 44px) / 0.95 var(--font-display);
		letter-spacing: -0.04em;
		color: var(--title);
	}
	a > span {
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
		header {
			padding-top: calc(20px + env(safe-area-inset-top));
			padding-bottom: 30px;
		}
		a > strong {
			font-size: 29px;
		}
		a > span {
			margin-top: 1px;
			font-size: 15px;
		}
		.visual b {
			font-size: 62px;
		}
	}
</style>
