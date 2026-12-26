<script lang="ts" module>
	import type { Grouping } from '#lib/domain/collection.ts';

	/** On revient à la collection là où on l'a quittée. */
	const place = { grouping: 'region' as Grouping, group: '', shelf: 0 };
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { groupWines, normalizeRegion } from '#lib/domain/collection.ts';
	import { describeStats, describeWine } from '#lib/domain/format.ts';
	import type { WineType } from '#lib/domain/wine.ts';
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
	const mainType = $derived(
		(Object.entries(group.stats) as [WineType, number][]).reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0]
	);
	const mood = $derived(wineMoods[mainType]);
	const tasted = regionsOf(wines);
	/** Vrai dès qu'on a changé de groupe : l'arrivée sur la page, elle, n'anime pas l'étagère. */
	let hasMoved = $state(false);

	let names: HTMLElement;
	let shelf = $state<HTMLElement>();

	onMount(() => {
		names.scrollLeft = index * names.clientWidth;
		if (shelf) shelf.scrollLeft = place.shelf;
	});

	function show(next: number) {
		if (next === index || !groups[next]) return;
		index = next;
		hasMoved = true;
		remember(0);
	}
	function remember(shelfPosition: number) {
		Object.assign(place, { grouping, group: group.name, shelf: shelfPosition });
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
		remember(0);
		await tick();
		names.scrollTo({ left: 0, behavior: 'instant' });
	}
</script>

<svelte:head><title>Collection | Di.Vinalisa</title></svelte:head>

<div class="screen" style:color={mood.textColor}>
	<LivingGradient palette={mood.palette} />
	<div class="atlas">
		<FranceMap selected={[...regionsOf(group.wines)]} {tasted} isDark={mood.isDark} />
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
		<ul
			bind:this={shelf}
			class={{ moved: hasMoved, few: group.wines.length < 3 }}
			aria-label="Mes bouteilles"
			onscroll={(event) => remember(event.currentTarget.scrollLeft)}
		>
			{#each group.wines as wine, at (wine.id)}
				<li style:--at={at}>
					<a href="/collection/{wine.id}" aria-labelledby="wine-{wine.id}">
						<div class="bottle"><BottleStage {wine} /></div>
						<h3 id="wine-{wine.id}">{wine.title}</h3>
						<p>{describeWine(wine)}</p>
					</a>
				</li>
			{/each}
		</ul>
	{/key}
</div>

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		/* Le fond passe derrière le bandeau de reprise, le contenu s'arrête au-dessus. */
		--banner-room: calc(var(--bottom-height) - var(--tab-bar-height));
		height: calc(100svh - var(--tab-bar-height));
		min-height: 540px;
		margin-bottom: calc(-1 * var(--banner-room));
		padding-bottom: var(--banner-room);
		overflow: hidden;
		transition: color var(--motion-slow);
	}
	.atlas {
		position: relative;
		flex: 1 1 52%;
		min-height: 0;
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
	ul {
		position: relative;
		flex: 1 1 48%;
		min-height: 0;
		display: flex;
		gap: 10px;
		overflow: auto hidden;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
		padding: 14px var(--gutter) 0;
		scroll-padding-inline: var(--gutter);
	}
	li {
		flex: 0 0 38%;
		min-width: 0;
		scroll-snap-align: start;
		view-timeline: --bottle-light inline;
	}
	.few {
		justify-content: center;
	}
	.few li {
		flex-basis: calc(50% - 5px);
	}
	a {
		display: flex;
		flex-direction: column;
		align-items: center;
		height: 100%;
		padding-bottom: 34px;
		text-align: center;
	}
	.bottle {
		flex: 1;
		min-height: 0;
		margin-bottom: 14px;
	}
	h3,
	li p {
		width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	h3 {
		font-size: 21px;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}
	li p {
		font-size: 13px;
		font-weight: 600;
	}
	.moved li {
		animation: stand-up var(--motion-slow) calc(min(var(--at), 4) * 60ms) var(--motion-ease-out) both;
	}
	@keyframes stand-up {
		from {
			opacity: 0;
			transform: translateY(70px) rotate(4deg);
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
