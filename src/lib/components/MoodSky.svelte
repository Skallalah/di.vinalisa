<script lang="ts">
	import type { WineMood } from '#lib/design/palettes.ts';
	import LivingGradient from './LivingGradient.svelte';

	/** Le dégradé vivant d'une page. Sur le sombre, un voile garde le texte blanc lisible. Remplit son parent. */
	let { mood }: { mood: WineMood } = $props();
</script>

<div class={['sky', { dark: mood.isDark }]}><LivingGradient palette={mood.palette} /></div>

<style>
	.sky {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.dark::after {
		content: '';
		position: absolute;
		inset: 0;
		background: rgb(30 2 6 / 0.26);
	}
</style>
