<script lang="ts" module>
	/** La même photo sert à tous les formats : seule la taille change, comme dans une vraie gamme. */
	export const formatBottlePath = '/bottles/paleine.webp';
</script>

<script lang="ts">
	import { bottleFormats, findFormat, heightOf } from '#lib/domain/discoveries.ts';

	/** Les formats côte à côte, à l'échelle réelle. Le suivant se remplit au fil des découvertes. */
	let { total }: { total: number } = $props();

	const { index: reached, progress } = $derived(findFormat(total));
	let shelf: HTMLElement;

	/** Le format atteint et le suivant tiennent toujours entiers ; les géants plus loin fondent dans le papier. */
	const unit = $derived(Math.min(190, 300 / heightOf(bottleFormats[Math.min(reached + 1, bottleFormats.length - 1)])));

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
			<div class="bottle" style:height="{heightOf(format) * unit}px">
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
		gap: 22px;
		height: 404px;
		padding: 0 var(--gutter) 40px;
		overflow: auto hidden;
		scrollbar-width: none;
		mask-image: linear-gradient(transparent, #000 40px);
	}
	li {
		display: grid;
		flex: none;
		justify-items: center;
		gap: 14px;
		font-size: 13px;
	}
	.bottle {
		position: relative;
		aspect-ratio: 285 / 939;
	}
	/* L'ombre au sol, légère comme sur une photo de studio. */
	.bottle::after {
		content: '';
		position: absolute;
		inset: auto -45% -8px;
		height: 16px;
		z-index: -1;
		background: radial-gradient(closest-side, rgb(0 0 0 / 0.22), transparent);
	}
	img {
		width: 100%;
		height: 100%;
	}
	/* Pas encore atteint : une silhouette grise, la forme suffit à le dire. */
	.outline {
		position: absolute;
		inset: 0;
		background: var(--grey-2);
		mask-size: 100% 100%;
	}
	i {
		position: absolute;
		inset: auto 0 0;
		background: var(--color-wine);
		animation: pour 1400ms 250ms var(--motion-ease-out) backwards;
	}
	strong {
		position: relative;
		isolation: isolate;
		padding: 3px 12px;
		font-weight: 600;
		color: var(--grey-text);
	}
	.reached strong {
		color: var(--color-ink);
	}
	/* Le format où l'on est : noir incliné, comme l'onglet choisi. */
	.current strong {
		font-weight: 800;
		color: var(--color-paper);
	}
	.current strong::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--color-ink);
		clip-path: polygon(7px 0, 100% 0, calc(100% - 7px) 100%, 0 100%);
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
