<script lang="ts">
	import { page } from '$app/state';
	import BrandTitle from './BrandTitle.svelte';
	import Icon from './Icon.svelte';
	import { link, pathIn } from '#lib/paths.ts';

	let { main, sub }: { main: string; sub: string } = $props();
	const isEvening = $derived(pathIn(page.url).startsWith('/soiree'));
</script>

<div><BrandTitle {main} {sub} /></div>
<a href={link(isEvening ? '/soiree' : '/collection')} aria-label={isEvening ? 'Revenir à la table' : 'Finir plus tard'}><Icon name="close" /></a>

<style>
	/* Le plus long, « La structure », laisse sa place à la croix. */
	div {
		--title-size: clamp(34px, 10.4vw, 50px);
	}
	a {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 14px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--veil);
		pointer-events: auto;
	}
</style>
