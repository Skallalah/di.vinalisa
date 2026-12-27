<script lang="ts">
	import { placeKinds, placesOf, type Place } from '#lib/domain/places.ts';
	import { link } from '#lib/paths.ts';
	import BottomSheet from '../BottomSheet.svelte';
	import Icon from '../Icon.svelte';
	import PlaceInfo from './PlaceInfo.svelte';
	import PlaceMap from './PlaceMap.svelte';
	import Steps from './Steps.svelte';

	/** Les lieux recommandés, sur la carte puis en liste. Toucher l'un ou l'autre ouvre la même fiche. */
	let kind = $state(0);
	const shown = $derived(placesOf(placeKinds[kind].id));
	let chosen = $state.raw<Place>();
	let sheet: BottomSheet;
	function open(place: Place) {
		chosen = place;
		sheet.open();
	}
</script>

<Steps label="Type de lieu" options={placeKinds.map(({ label }) => label)} value={kind} onchange={(next) => (kind = next)} />
<PlaceMap places={shown} onopen={open} />
{#if shown.length}
	<ul aria-label={placeKinds[kind].label}>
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
	<p>Pas encore de bar à vin. Les premières adresses arrivent.</p>
{/if}

<BottomSheet bind:this={sheet} title={chosen?.name ?? ''}>{#if chosen}<PlaceInfo place={chosen} />{/if}</BottomSheet>

<style>
	button {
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
	p {
		padding-block: 10px;
		font: italic 400 21px/1.25 var(--font-accent);
	}
</style>
