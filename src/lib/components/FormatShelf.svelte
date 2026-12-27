<script lang="ts" module>
	/** La même bouteille sans étiquette sert à tous les formats : seule la taille change, comme dans une vraie gamme. */
	export const formatBottlePath = '/bottles/generique.webp';
</script>

<script lang="ts">
	import { bottleFormats, findFormat, heightOf } from '#lib/domain/discoveries.ts';

	/** Les formats côte à côte, à l'échelle réelle. Le suivant se remplit au fil des découvertes. */
	let { total }: { total: number } = $props();

	const { index: reached, progress } = $derived(findFormat(total));
	let shelf: HTMLElement;

	$effect(() => {
		const current = shelf.children[reached] as HTMLElement;
		const right = shelf.children[Math.min(reached + 1, bottleFormats.length - 1)] as HTMLElement;
		const middle = (current.offsetLeft + right.offsetLeft + right.offsetWidth) / 2;
		shelf.scrollLeft = middle - shelf.clientWidth / 2;
	});
</script>

<ol bind:this={shelf} aria-label="Formats">
	{#each bottleFormats as format, index (format.name)}
		<li class={{ reached: index <= reached, current: index === reached }} aria-current={index === reached ? 'step' : undefined}>
			<div class="bottle" style:height="{heightOf(format) * 178}px">
				{#if index <= reached}
					<img src={formatBottlePath} alt="" draggable="false" />
				{:else}
					<span class="outline" style:mask-image="url({formatBottlePath})">
						{#if index === reached + 1}<i style:height="{progress * 100}%"></i>{/if}
					</span>
				{/if}
			</div>
			<strong>{format.name}</strong>
		</li>
	{/each}
</ol>

<style>
	ol {
		position: relative;
		display: flex;
		align-items: flex-end;
		gap: 20px;
		height: 372px;
		padding: 0 var(--gutter) 34px;
		overflow: auto hidden;
		scrollbar-width: none;
		mask-image: linear-gradient(transparent, #000 60px);
	}
	li {
		display: grid;
		flex: none;
		justify-items: center;
		gap: 10px;
		font-size: 13px;
	}
	.bottle {
		position: relative;
		aspect-ratio: 361 / 1400;
	}
	/* L'ombre au sol. */
	.bottle::after {
		content: '';
		position: absolute;
		inset: auto -45% -9px;
		height: 18px;
		z-index: -1;
		background: radial-gradient(closest-side, rgb(0 0 0 / 0.55), transparent);
	}
	img {
		width: 100%;
		height: 100%;
	}
	.outline {
		position: absolute;
		inset: 0;
		background: rgb(24 3 6 / 0.62);
		mask-size: 100% 100%;
	}
	i {
		position: absolute;
		inset: auto 0 0;
		background: linear-gradient(90deg, #a56a2a, #f3d692 34%, #d9a04a 62%, #8a4f1c);
		border-top: 2px solid #fff3d2;
		animation: pour 1400ms 250ms var(--motion-ease-out) backwards;
	}
	strong {
		font-weight: 600;
	}
	.current strong {
		font-weight: 800;
	}
	li:not(.current).reached img {
		filter: brightness(0.72);
	}
	@keyframes pour {
		from {
			height: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none;
		}
	}
</style>
