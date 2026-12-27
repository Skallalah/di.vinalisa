<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import { sections } from '#lib/domain/library.ts';
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<header><BrandTitle main="Les ressources" /></header>
	<nav aria-label="Rubriques">
		{#each sections as { slug, title, subtitle }, index (slug)}
			<a href="/ressources/rubrique/{slug}" style:--order={index}><strong>{title}</strong><span>{subtitle}</span></a>
		{/each}
		<a class="gazette" href="/ressources/gazette" style:--order="3"><strong>La Gazette</strong><span>les dégustations, racontées</span></a>
	</nav>
</div>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
		padding: calc(26px + env(safe-area-inset-top)) var(--gutter) 40px;
	}
	nav {
		flex: 1;
		display: grid;
		grid-auto-rows: minmax(84px, 1fr);
		gap: 16px;
		padding-top: 24px;
	}
	a {
		display: grid;
		align-content: center;
		justify-items: center;
		background: #e4e2df;
		text-align: center;
		clip-path: polygon(26px 0, 100% 0, calc(100% - 26px) 100%, 0 100%);
		transition: background-color var(--motion-base), color var(--motion-base), scale var(--motion-base) var(--motion-ease-out);
		animation: arrive var(--motion-slow) calc(var(--order) * 70ms) var(--motion-ease-out) backwards;
	}
	a:active {
		background: var(--color-wine);
		color: #fff;
		scale: 0.97;
	}
	strong {
		font: italic 800 clamp(28px, 8.500vw, 38px) / 1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	span {
		margin-top: 5px;
		font: italic 400 18px/1.1 var(--font-accent);
	}
	.gazette {
		background: #000;
		color: #fff;
		clip-path: none;
	}
	.gazette strong {
		font: 400 clamp(33px, 10vw, 44px) / 1 var(--font-display);
		letter-spacing: 0.005em;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(-34px);
		}
	}
</style>
