<script lang="ts">
	import type { Photo } from '#lib/domain/booklets.ts';
	import { link } from '#lib/paths.ts';

	/** Les photos, entières, à faire défiler de gauche à droite. */
	let { photos, label }: { photos: readonly Photo[]; label: string } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex : une rangée qui défile se parcourt aussi au clavier. -->
<ul aria-label={label} tabindex="0">
	{#each photos as { src, alt, width, height }, index (src)}
		<li style:--ratio={width / height}><img src={link(src)} {alt} {width} {height} loading={index > 1 ? 'lazy' : 'eager'} decoding="async" /></li>
	{/each}
</ul>

<style>
	ul {
		--room: min(100vw, var(--page-width));
		display: flex;
		align-items: center;
		gap: 12px;
		padding-inline: var(--gutter);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	/* Personne n'est coupé : une photo en largeur garde sa largeur, une photo en hauteur sa hauteur. */
	li {
		flex: none;
		width: min(var(--room) * 0.88, 480px * var(--ratio));
		scroll-snap-align: center;
	}
	img {
		width: 100%;
		height: auto;
	}
</style>
