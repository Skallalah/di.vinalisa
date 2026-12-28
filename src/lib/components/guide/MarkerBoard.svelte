<script lang="ts">
	import type { Marker } from '#lib/domain/grape-aromas.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import AromaTile from '../AromaTile.svelte';
	import NoData from '../NoData.svelte';

	/** Les arômes attendus dans les vins d'ici, par couleur de vin. Au trait tant que je ne les ai pas notés, puis en couleur. */
	let { markers }: { markers: Record<WineColor, readonly Marker[]> } = $props();

	const wines = [{ color: 'red', title: 'Vins rouges' }, { color: 'white', title: 'Vins blancs' }] as const;
</script>

{#each wines as { color, title } (color)}
	<section>
		<h2>{title}</h2>
		{#if markers[color].length}
			<ul aria-label="Marqueurs, {title.toLowerCase()}">
				{#each markers[color] as { id, label, isNoted } (id ?? label)}
					<li class={{ waiting: !isNoted }} data-noted={isNoted}>
						<AromaTile {id} {label} isChosen={false} />
						<span class="visually-hidden">{isNoted ? 'Déjà noté ici' : 'Pas encore noté ici'}</span>
					</li>
				{/each}
			</ul>
		{:else}<NoData />{/if}
	</section>
{/each}

<style>
	section {
		display: grid;
		gap: 22px;
	}
	section + section {
		margin-top: 26px;
	}
	h2 {
		font-size: 36px;
		letter-spacing: -0.035em;
	}
	ul {
		--icon-size: 66px;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 26px 6px;
	}
	/* Pas encore noté : le dessin attend sa couleur. */
	.waiting {
		color: #6f625a;
	}
	.waiting :global(.tint) {
		opacity: 0;
	}
	.waiting :global(.picture::before) {
		opacity: 0;
	}
</style>
