<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';

	const universes = [
		{ name: 'Apprendre', topic: 'Notions et théorie', color: 'paper', dark: false },
		{ name: 'Quiz', topic: 'Culture et histoire', color: 'grey', dark: false },
		{ name: 'Déguster', topic: 'Mets et vins', color: 'wine', dark: true },
		{ name: 'Partager', topic: 'Dégustations et événements', color: 'linen', dark: false },
		{ name: 'Boire', topic: 'Reco et découvertes', color: 'brown', dark: true },
		{ name: 'Fun Facts', topic: 'Anecdotes et infos insolites', color: 'terracotta', dark: false }
	];
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<header>
	<BrandTitle main="Les ressources" sub="à garder sous la main" />
	<p>Les contenus arrivent. Voici les six univers qui les rangeront.</p>
</header>
<ul>
	{#each universes as { name, topic, color, dark } (name)}
		<li class={{ dark }} style:background="var(--color-{color})">
			<strong>{name}</strong><span>{topic}</span>
		</li>
	{/each}
</ul>

<style>
	header {
		padding: calc(34px + env(safe-area-inset-top)) var(--gutter) 28px;
	}
	header p {
		margin-top: 16px;
		max-width: 30ch;
	}
	li {
		display: grid;
		gap: 2px;
		padding: 24px var(--gutter) 46px;
		margin-top: -22px;
		clip-path: polygon(0 22px, 100% 0, 100% 100%, 0 100%);
		padding-top: 42px;
	}
	li:first-child {
		margin-top: 0;
	}
	li:last-child {
		padding-bottom: 60px;
	}
	strong {
		font: 400 40px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	.dark {
		color: #fff;
	}
</style>
