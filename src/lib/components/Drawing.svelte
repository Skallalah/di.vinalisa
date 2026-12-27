<script lang="ts">
	import type { DrawingName } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';

	/** Un pictogramme des infographies. Le trait prend la couleur du texte ; le dessin tient dans un carré de `size`. */
	let { name, size = 64 }: { name: DrawingName; size?: number } = $props();
</script>

<i aria-hidden="true" data-drawing={name} style:--size="{size}px" style:--drawing="url({link(`/drawings/${name}.webp`)})"></i>

<style>
	i {
		display: block;
		flex: none;
		width: var(--size);
		height: var(--size);
		background: currentColor;
		mask: var(--drawing) center / contain no-repeat;
	}
</style>
