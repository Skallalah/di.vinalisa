<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { sectionMoods } from '#lib/design/palettes.ts';
	import { sections } from '#lib/domain/library.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';

	/** Une bouteille pour les mots, un verre pour la dégustation, une grappe pour la curiosité. */
	const wine = findWine('creisses')!;
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<header><BrandTitle main="Les ressources" /></header>
	<nav aria-label="Rubriques">
		{#each sections as { slug, title, subtitle }, index (slug)}
			<a
				class={[slug, { mirrored: index % 2 }]}
				href="/ressources/rubrique/{slug}"
				data-band={slug}
				style:color={sectionMoods[slug].textColor}
				style:--ground={sectionMoods[slug].palette[0]}
				style:--order={index}
			>
				<!-- Un seul dégradé vivant à l'écran : sur le bandeau sombre, où il se voit. -->
				{#if sectionMoods[slug].isDark}<LivingGradient palette={sectionMoods[slug].palette} />{/if}
				<div class="visual" aria-hidden="true">
					{#if slug === 'definir'}<div class="bottle"><BottleStage {wine} /></div>
					{:else if slug === 'deguster'}<img class="glass" src="/robes/rubis.webp" alt="" />
					{:else}<img class="grape" src="/grapes/pinot-noir.webp" alt="" />{/if}
				</div>
				<strong>{title}</strong><span>{subtitle}</span>
			</a>
		{/each}
		<a class="gazette" href="/ressources/gazette" data-band="gazette" style:--order="3">
			<img class="scenery" src="/gazette/degustation-3.jpg" alt="" decoding="async" />
			<strong>La Gazette</strong><span>les dégustations, racontées</span>
		</a>
	</nav>
</div>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--tab-bar-height));
		min-height: 520px;
		/* Le bandeau de reprise flotte sur la dernière image ; le texte reste au-dessus. */
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
	}
	header {
		padding: calc(26px + env(safe-area-inset-top)) var(--gutter) 38px;
		color: #fff;
		background:
			radial-gradient(70% 90% at 95% 0%, var(--color-terracotta), transparent),
			radial-gradient(60% 80% at 0% 100%, var(--color-brown), transparent), var(--color-wine);
	}
	nav {
		flex: 1;
		display: flex;
		flex-direction: column;
		margin-top: -18px;
	}
	/* Des bandeaux inclinés, chacun recouvrant un peu le précédent, comme dans les actus. */
	a {
		--slant: 18px;
		position: relative;
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: var(--slant) var(--gutter) 0;
		margin-top: calc(-1 * var(--slant));
		overflow: clip;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
		transition: scale var(--motion-base) var(--motion-ease-out);
		animation: arrive var(--motion-slow) calc(var(--order) * 70ms) var(--motion-ease-out) backwards;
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
	.definir {
		background:
			radial-gradient(60% 120% at 88% 10%, #e3cf92, transparent),
			radial-gradient(50% 100% at 10% 100%, #d3b7a3, transparent), var(--ground);
	}
	.deguster {
		background:
			radial-gradient(60% 120% at 86% 30%, #e4bfb7, transparent),
			radial-gradient(50% 100% at 0% 100%, #eaddd0, transparent), var(--ground);
	}
	.decouvrir {
		background: var(--ground);
	}
	strong,
	span {
		position: relative;
	}
	strong {
		font: 400 clamp(38px, 12vw, 52px) / 0.95 var(--font-display);
		letter-spacing: -0.045em;
	}
	span {
		max-width: 75%;
		margin-top: 6px;
		font: italic 400 18px/1.15 var(--font-accent);
	}
	.visual {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.visual > * {
		position: absolute;
		transition: rotate var(--motion-slow) var(--motion-spring), scale var(--motion-slow) var(--motion-spring);
		animation: drop var(--motion-reveal) calc(var(--order) * 90ms) var(--motion-spring) backwards;
	}
	/* La bouteille déborde du bandeau : on n'en voit que le caractère. */
	.bottle {
		top: 24px;
		right: 76px;
		height: 310px;
		rotate: 14deg;
	}
	.glass {
		top: 22px;
		right: 24px;
		width: 190px;
		max-width: none;
		rotate: -90deg;
		mix-blend-mode: multiply;
	}
	.grape {
		top: 8px;
		right: 8px;
		height: 128%;
		rotate: 8deg;
		filter: drop-shadow(0 14px 16px rgb(0 0 0 / 0.45));
	}
	a:active .bottle {
		rotate: 8deg;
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
		color: #fff;
		background: #1c0806;
	}
	.scenery {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 62%;
	}
	.gazette::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(80deg, rgb(28 8 6 / 0.92) 30%, rgb(28 8 6 / 0.6) 62%, rgb(28 8 6 / 0.15));
	}
	.gazette strong,
	.gazette span {
		z-index: 1;
	}
	@media (max-height: 720px) {
		header {
			padding-top: calc(18px + env(safe-area-inset-top));
			padding-bottom: 30px;
		}
		span {
			margin-top: 3px;
			font-size: 17px;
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
