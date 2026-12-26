<script lang="ts">
	import BrandTitle from './BrandTitle.svelte';
	import Icon from './Icon.svelte';

	let { main, sub }: { main: string; sub: string } = $props();
</script>

<BrandTitle {main} {sub} />
<a href="/collection" aria-label="Finir plus tard"><Icon name="close" /></a>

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
		background: rgb(0 0 0 / 0.07);
		pointer-events: auto;
	}
</style>
