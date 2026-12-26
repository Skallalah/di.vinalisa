<script lang="ts">
	import { capLacquers, drawEmblem } from '#lib/caps/cap-emblems.ts';
	import type { CapFace } from '#lib/caps/cap-renderer.ts';

	/** Une capsule sans 3D, pour les appareils sans carte graphique. Remplit son parent. */
	let { face }: { face: CapFace } = $props();

	const emblem = $derived(`url(${drawEmblem(face.id, face.title).toDataURL()})`);
</script>

<span class={['plate', face.metal ?? 'raw']} style:--lacquer={capLacquers[face.id]}>
	<i style:mask-image={emblem}></i>
</span>

<style>
	.plate {
		position: absolute;
		inset: 11%;
		border-radius: 50%;
		background: radial-gradient(circle at 34% 26%, rgb(255 255 255 / 0.4), transparent 46%), var(--lacquer);
		box-shadow:
			inset 0 0 0 5px var(--metal),
			0 8px 18px rgb(0 0 0 / 0.5);
	}
	.copper {
		--metal: #d98a66;
	}
	.silver {
		--metal: #dcdcdf;
	}
	.gold {
		--metal: #e8bf62;
	}
	.raw {
		--metal: #6b5f5c;
		background: #3a3130;
	}
	i {
		position: absolute;
		inset: 0;
		background: var(--metal);
		mask-mode: luminance;
		mask-size: 100%;
	}
</style>
