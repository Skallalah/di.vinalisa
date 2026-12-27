<script lang="ts">
	import { page } from '$app/state';
	import BrandTitle from './BrandTitle.svelte';
	import Icon from './Icon.svelte';

	let { main, sub }: { main: string; sub: string } = $props();
	const isEvening = $derived(page.url.pathname.startsWith('/soiree'));
</script>

<BrandTitle {main} {sub} />
<a class="icon-button" href={isEvening ? '/soiree' : '/collection'} aria-label={isEvening ? 'Revenir à la table' : 'Finir plus tard'}><Icon name="close" /></a>

<style>
	a {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 10px;
		pointer-events: auto;
	}
</style>
