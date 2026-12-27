<script lang="ts">
	import Icon from './Icon.svelte';
	import { link } from '#lib/paths.ts';

	/** Le retour, dans une pastille : bordeaux sur le clair, fumée sur le sombre. */
	let { href, label }: { href: string; label: string } = $props();
</script>

<a href={link(href)} aria-label={label}><Icon name="back" /></a>

<style>
	a {
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		border-radius: 50%;
		background: var(--back-ground, var(--accent));
		color: #fff;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	a:active {
		scale: 0.9;
	}
	:global(.mood.dark) a {
		--back-ground: rgb(0 0 0 / 0.32);
	}
	/* Sur le noir, la fumée ne se voit plus. */
	:global(.mood[data-universe='gazette']) a {
		--back-ground: rgb(255 255 255 / 0.16);
	}
</style>
