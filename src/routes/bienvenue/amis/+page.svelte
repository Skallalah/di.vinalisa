<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import FriendFinder from '#lib/components/friends/FriendFinder.svelte';
	import { link } from '#lib/paths.ts';
</script>

<svelte:head><title>Mes premiers amis | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<header>
		<BrandTitle main="Mes amis" sub="pour suivre leurs dégustations" />
		<p>Personnes fictives, pour la démonstration</p>
	</header>
	<FriendFinder />
	<div class="next"><a href={link('/actus')}>Voir les actus</a></div>
</PageMood>

<style>
	header {
		padding: calc(34px + env(safe-area-inset-top)) var(--gutter) 22px;
	}
	p {
		margin-top: 8px;
		font-size: 13px;
		font-weight: 600;
	}
	/* Toujours sous le pouce : ajouter des amis reste facultatif. */
	.next {
		position: sticky;
		z-index: 5;
		bottom: 0;
		padding: 14px var(--gutter) calc(18px + env(safe-area-inset-bottom));
		background: linear-gradient(transparent, var(--ground) 34%);
	}
	a {
		display: grid;
		place-items: center;
		min-height: 56px;
		border-radius: 28px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
</style>
