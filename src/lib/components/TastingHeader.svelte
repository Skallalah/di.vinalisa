<script lang="ts">
	import BrandTitle from './BrandTitle.svelte';

	let { main, sub }: { main: string; sub: string } = $props();
</script>

<BrandTitle {main} {sub} />
<a href="/collection">Finir plus tard</a>

<style>
	a {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 14px;
		display: grid;
		place-items: center;
		min-height: 44px;
		padding-inline: 14px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 700;
		background: rgb(0 0 0 / 0.07);
		pointer-events: auto;
	}
</style>
