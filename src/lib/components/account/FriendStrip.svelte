<script lang="ts">
	import type { Friend } from '#lib/domain/friends.ts';
	import Avatar from '../Avatar.svelte';

	/** Mes amis, à portée de pouce. */
	let { friends }: { friends: readonly Friend[] } = $props();
</script>

<section>
	<header><h2>Mes amis</h2><a href="/compte/amis">Tout voir</a></header>
	<ul>
		{#each friends as { slug, name } (slug)}
			<li><a href="/compte/amis/{slug}"><Avatar {name} size={62} /><span>{name}</span></a></li>
		{/each}
	</ul>
</section>

<style>
	section {
		padding-top: 34px;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-inline: var(--gutter);
	}
	h2 {
		font-size: 32px;
		letter-spacing: -0.035em;
	}
	header a {
		display: grid;
		place-items: center;
		min-height: 44px;
		font-weight: 700;
	}
	ul {
		display: flex;
		gap: 16px;
		padding: 8px var(--gutter) 4px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		flex: none;
	}
	li a {
		display: grid;
		justify-items: center;
		gap: 8px;
		font-size: 13px;
		font-weight: 600;
	}
</style>
