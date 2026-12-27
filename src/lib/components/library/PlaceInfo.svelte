<script lang="ts">
	import { directionsTo, type Place } from '#lib/domain/places.ts';
	import { link } from '#lib/paths.ts';
	import Icon from '../Icon.svelte';

	/** Tout ce qu'on sait d'un lieu : ses photos, son adresse, ses horaires, et la route pour y aller. */
	let { place }: { place: Place } = $props();
</script>

<div class="info">
	<ul class="photos">{#each place.photos as { src, alt, width, height } (src)}<li><img src={link(src)} {alt} {width} {height} /></li>{/each}</ul>
	<p class="note">{place.note}</p>
	<p class="address"><Icon name="regions" />{place.address}</p>
	<h3>Horaires</h3>
	<dl>
		{#each place.hours as { days, slots } (days)}
			<div><dt>{days}</dt><dd>{#each slots as slot (slot)}<span>{slot}</span>{/each}</dd></div>
		{/each}
	</dl>
	<a href={directionsTo(place)} target="_blank" rel="noopener">Y aller</a>
</div>

<style>
	.info {
		padding: 0 var(--gutter) 24px;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.photos {
		display: flex;
		gap: 10px;
		margin-inline: calc(-1 * var(--gutter));
		padding-inline: var(--gutter);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: var(--gutter);
		scrollbar-width: none;
	}
	.photos li {
		flex: 0 0 86%;
		scroll-snap-align: start;
	}
	img {
		width: 100%;
		height: 190px;
		object-fit: cover;
	}
	.note {
		margin-top: 18px;
		font: italic 400 21px/1.2 var(--font-accent);
	}
	.address {
		display: flex;
		gap: 10px;
		margin-top: 12px;
		font-weight: 600;
	}
	.address :global(svg) {
		flex: none;
		color: var(--color-wine);
	}
	h3 {
		margin-top: 22px;
		font-size: 25px;
		letter-spacing: -0.02em;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding-block: 10px;
		border-bottom: 1px solid var(--rule);
	}
	dt {
		font-weight: 700;
	}
	dd span {
		display: block;
		font-variant-numeric: tabular-nums;
	}
	a {
		display: grid;
		place-items: center;
		min-height: 54px;
		margin-top: 22px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 800;
	}
</style>
