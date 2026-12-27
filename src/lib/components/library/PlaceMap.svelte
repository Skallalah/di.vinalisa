<script lang="ts">
	import 'maplibre-gl/dist/maplibre-gl.css';
	import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
	import type { Map as StreetMap, Marker } from 'maplibre-gl';
	import { onMount } from 'svelte';
	import type { Place } from '#lib/domain/places.ts';
	import { franceBounds, streetStyle } from '#lib/map/street-style.ts';
	import { link } from '#lib/paths.ts';

	/** La carte de France, de tout le pays jusqu'à la rue. Chaque lieu est une épingle avec sa photo. */
	let { places, onopen }: { places: readonly Place[]; onopen: (place: Place) => void } = $props();

	let frame: HTMLElement;
	let map = $state.raw<StreetMap>();
	let library: typeof import('maplibre-gl') | undefined;
	let isUnavailable = $state(false);
	let isAway = $state(false);
	const pace = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400);

	onMount(() => {
		let isGone = false;
		// La bibliothèque de carte pèse lourd : elle ne se charge que sur cette page.
		import('maplibre-gl')
			.then((loaded) => {
				if (isGone) return;
				library = loaded;
				loaded.setWorkerUrl(workerUrl);
				const created = new loaded.Map({
					container: frame,
					style: streetStyle,
					bounds: franceBounds,
					fitBoundsOptions: { padding: 6 },
					minZoom: 3.5,
					maxZoom: 18,
					dragRotate: false,
					pitchWithRotate: false,
					attributionControl: { compact: true }
				});
				created.touchZoomRotate.disableRotation();
				// Une tuile manquante ne se voit pas ; sans aucune tuile, il n'y a pas de carte.
				let hasTiles = false;
				created.on('error', () => (isUnavailable = !hasTiles));
				created.on('sourcedata', ({ tile }) => {
					if (!tile) return;
					hasTiles = true;
					isUnavailable = false;
				});
				created.on('zoomend', () => (isAway = created.getZoom() > 7));
				map = created;
			})
			.catch(() => (isUnavailable = true));
		return () => {
			isGone = true;
			map?.remove();
		};
	});

	function pin(place: Place): Marker {
		const button = document.createElement('button');
		button.className = 'pin';
		button.setAttribute('aria-label', place.name);
		const photo = document.createElement('img');
		photo.src = link(place.photos[0].src);
		photo.alt = '';
		button.append(photo);
		button.addEventListener('click', () => {
			map!.flyTo({ center: [...place.position], zoom: Math.max(map!.getZoom(), 15.5), duration: pace() });
			onopen(place);
		});
		return new library!.Marker({ element: button, anchor: 'bottom' }).setLngLat([...place.position]).addTo(map!);
	}
	$effect(() => {
		if (!map) return;
		const markers = places.map(pin);
		return () => markers.forEach((marker) => marker.remove());
	});
</script>

<div class="frame">
	<div class="map" role="region" aria-label="Carte des lieux" bind:this={frame}></div>
	{#if isUnavailable}<p>La carte a besoin d’internet. Les adresses restent en dessous.</p>{/if}
	{#if isAway}<button class="country" onclick={() => map!.fitBounds(franceBounds, { padding: 6, duration: pace() })}>Toute la France</button>{/if}
</div>

<style>
	.frame {
		position: relative;
		height: min(56svh, 480px);
		margin-inline: calc(-1 * var(--gutter));
		background: var(--color-paper);
		color: var(--color-ink);
	}
	.map {
		position: absolute;
		inset: 0;
		font-family: var(--font-ui);
	}
	p {
		position: absolute;
		inset: auto 16px 40px;
		padding: 12px 16px;
		background: var(--color-linen);
		font-weight: 600;
		text-align: center;
	}
	.country {
		position: absolute;
		top: 12px;
		left: 12px;
		min-height: 44px;
		padding-inline: 18px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
	}
	.map :global(.pin) {
		width: 62px;
		height: 72px;
		padding: 0;
		filter: drop-shadow(0 5px 6px rgb(0 0 0 / 0.35));
	}
	.map :global(.pin img) {
		position: relative;
		width: 62px;
		height: 62px;
		border: 3.500px solid var(--color-wine);
		border-radius: 50%;
		object-fit: cover;
	}
	.map :global(.pin::before) {
		content: '';
		position: absolute;
		bottom: 1px;
		left: 50%;
		width: 20px;
		height: 20px;
		translate: -50%;
		rotate: 45deg;
		background: var(--color-wine);
	}
</style>
