<script lang="ts" module>
	import type { Grouping } from '#lib/domain/collection.ts';

	/** On revient à la collection là où on l'a quittée. */
	const place = { grouping: 'region' as Grouping, group: '' };
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import ColorShelves from '#lib/components/ColorShelves.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import { groupWines, normalizeRegion } from '#lib/domain/collection.ts';
	import { describeStats } from '#lib/domain/format.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const options = [
		{ id: 'region', label: 'Régions' },
		{ id: 'grape', label: 'Cépages' }
	] as const;

	const regionsOf = (wines: readonly { region?: string }[]) =>
		new Set(wines.flatMap(({ region }) => (region ? [normalizeRegion(region)] : [])));

	let grouping = $state(place.grouping);
	const wines = notebookState.wines;
	const groups = $derived(groupWines(wines, grouping));
	let index = $state(Math.max(0, groupWines(wines, place.grouping).findIndex(({ name }) => name === place.group)));
	const group = $derived(groups[Math.min(index, groups.length - 1)]);
	const tasted = regionsOf(wines);
	/** Vrai dès qu'on a changé de groupe : l'arrivée sur la page, elle, n'anime pas l'étagère. */
	let hasMoved = $state(false);

	let names: HTMLElement;

	onMount(() => {
		names.scrollLeft = index * names.clientWidth;
	});

	/** Au retour d'une fiche, la bouteille quittée est sous les yeux. */
	afterNavigate(({ from }) => {
		const id = from?.params?.wineId;
		if (id) document.querySelector(`main a[href$="/collection/${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
	});

	function show(next: number) {
		if (next === index || !groups[next]) return;
		index = next;
		hasMoved = true;
		remember();
	}
	function remember() {
		Object.assign(place, { grouping, group: group.name });
	}
	const trackNames = () => show(Math.round(names.scrollLeft / names.clientWidth));
	function step(by: number) {
		const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		names.scrollTo({ left: (index + by) * names.clientWidth, behavior: isCalm ? 'instant' : 'smooth' });
	}
	async function groupBy(next: Grouping) {
		if (next === grouping) return;
		grouping = next;
		index = 0;
		hasMoved = true;
		remember();
		await tick();
		names.scrollTo({ left: 0, behavior: 'instant' });
	}
</script>

<svelte:head><title>Collection | Di.Vinalisa</title></svelte:head>

<PageMood universe="drink">
<div class="screen">
	<div class="atlas">
		<FranceMap selected={[...regionsOf(group.wines)]} {tasted} isDark />
		<header>
			<BrandTitle main="Ma collection" sub="{wines.length} bouteilles" />
			<div class="modes" role="group" aria-label="Ranger par">
				{#each options as { id, label } (id)}
					<button aria-pressed={grouping === id} onclick={() => groupBy(id)}>{label}</button>
				{/each}
			</div>
		</header>
		<div class="names" bind:this={names} onscroll={trackNames} data-group-names>
			{#each groups as { name, stats }, at (name)}
				<div class="name" aria-hidden={at !== index}>
					<h2 class={{ long: name.length > 10 }}>{name}</h2>
					<p>{describeStats(stats)}</p>
				</div>
			{/each}
		</div>
		<div class="arrows">
			<button aria-label="Groupe précédent" disabled={index === 0} onclick={() => step(-1)}><Icon name="back" /></button>
			<button aria-label="Groupe suivant" disabled={index === groups.length - 1} onclick={() => step(1)}>
				<span><Icon name="back" /></span>
			</button>
		</div>
	</div>
	<p class="visually-hidden" role="status">{group.name}, {describeStats(group.stats)}</p>
	{#key `${grouping} ${group.name}`}
		<div class={['shelves', { moved: hasMoved }]}><ColorShelves wines={group.wines} showsEmpty={grouping === 'region'} /></div>
	{/key}
</div>
</PageMood>

<style>
	.atlas {
		position: relative;
		height: clamp(340px, 52svh, 460px);
		overflow: hidden;
	}
	header {
		position: relative;
		z-index: 1;
		padding: calc(22px + env(safe-area-inset-top)) var(--gutter) 0;
		pointer-events: none;
	}
	.modes {
		position: absolute;
		right: 12px;
		bottom: -14px;
		display: flex;
		pointer-events: auto;
	}
	.modes button {
		min-height: 44px;
		padding-inline: 9px;
		font-weight: 600;
	}
	.modes [aria-pressed='true'] {
		font-weight: 800;
		text-decoration: underline 3px;
		text-underline-offset: 7px;
	}
	/* Toute la carte se balaie du doigt ; le nom est posé en bas. */
	.names {
		position: absolute;
		inset: 0;
		display: flex;
		overflow: auto hidden;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	.name {
		flex: 0 0 100%;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 0 120px 4px var(--gutter);
		scroll-snap-align: center;
		scroll-snap-stop: always;
		view-timeline: --name inline;
	}
	h2 {
		font-size: clamp(52px, 16vw, 76px);
		line-height: 0.88;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	h2.long {
		white-space: normal;
		font-size: clamp(34px, 10.500vw, 48px);
		line-height: 0.92;
	}
	.name p {
		margin-top: 8px;
		font-weight: 700;
	}
	.arrows {
		position: absolute;
		right: 10px;
		bottom: -4px;
		display: flex;
	}
	.arrows button {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
	}
	.arrows span {
		display: grid;
		transform: scaleX(-1);
	}
	.arrows :disabled {
		opacity: 0.35;
		cursor: default;
	}
	/* Les mêmes rangées que dans une région. */
	.shelves {
		padding: 30px var(--gutter) 40px;
	}
	.moved {
		animation: settle var(--motion-base) var(--motion-ease-out);
	}
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.name > * {
				animation: pass linear both;
				animation-timeline: --name;
			}
		}
	}
	/* Le nom file plus vite que le doigt et s'efface sur les bords. */
	@keyframes pass {
		0% {
			opacity: 0;
			transform: translateX(45%);
		}
		50% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: translateX(-45%);
		}
	}
</style>
