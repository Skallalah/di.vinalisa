<script lang="ts">
	import { page } from '$app/state';
	import BrandTitle from './BrandTitle.svelte';
	import Icon from './Icon.svelte';
	import { link, pathIn } from '#lib/paths.ts';

	let { main, sub }: { main: string; sub: string } = $props();
	const isEvening = $derived(pathIn(page.url).startsWith('/soiree'));
</script>

<BrandTitle {main} {sub} />
<a href={link(isEvening ? '/soiree' : '/collection')} aria-label={isEvening ? 'Revenir à la table' : 'Finir plus tard'}><Icon name="close" /></a>

<style>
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
