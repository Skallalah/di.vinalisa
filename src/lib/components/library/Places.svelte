<script lang="ts">
	import { placeKinds, placesOf, type Place, type PlaceKind } from '#lib/domain/places.ts';
	import { link } from '#lib/paths.ts';
	import BottomSheet from '../BottomSheet.svelte';
	import Drawing from '../Drawing.svelte';
	import Icon from '../Icon.svelte';
	import IconTabs from '../IconTabs.svelte';
	import NoData from '../NoData.svelte';
	import PlaceInfo from './PlaceInfo.svelte';
	import PlaceMap from './PlaceMap.svelte';

	/** Les lieux recommandés, sur la carte puis en liste. Toucher l'un ou l'autre ouvre la même fiche. */
	let kind = $state<PlaceKind>('shop');
	const shown = $derived(placesOf(kind));
	const { name } = $derived(placeKinds.find(({ id }) => id === kind)!);
	let chosen = $state.raw<Place>();
	let sheet: BottomSheet;
	function open(place: Place) {
		chosen = place;
		sheet.open();
	}
</script>

<div class="kinds">
	<IconTabs bind:value={kind} label="Type de lieu" options={placeKinds}>
		{#snippet icon(id)}<Drawing name={placeKinds.find((option) => option.id === id)!.drawing} size={64} />{/snippet}
	</IconTabs>
</div>
<PlaceMap places={shown} onopen={open} />
{#if shown.length}
	<ul aria-label={name}>
		{#each shown as place (place.slug)}
			<li>
				<button onclick={() => open(place)}>
					<img src={link(place.photos[0].src)} alt="" />
					<span><strong>{place.name}</strong>{place.address}</span>
					<Icon name="next" />
				</button>
			</li>
		{/each}
	</ul>
{:else}
	<NoData />
{/if}

<BottomSheet bind:this={sheet} title={chosen?.name ?? ''}>{#if chosen}<PlaceInfo place={chosen} />{/if}</BottomSheet>

<style>
	.kinds {
		padding-bottom: 14px;
	}
	li button {
		display: flex;
		align-items: center;
		gap: 16px;
		width: 100%;
		padding-block: 12px;
		text-align: left;
	}
	img {
		flex: none;
		width: 74px;
		height: 74px;
		border-radius: 50%;
		object-fit: cover;
	}
	span {
		flex: 1;
		line-height: 1.3;
	}
	strong {
		display: block;
		font: 400 26px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
</style>
