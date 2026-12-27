<script lang="ts" module>
	import type { Grouping } from '#lib/domain/collection.ts';

	/** On revient à la collection là où on l'a quittée. */
	const place = { grouping: 'region' as Grouping, group: '', shelf: 0 };
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BandHeader from '#lib/components/BandHeader.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { groupWines, normalizeRegion } from '#lib/domain/collection.ts';
	import { describeStats, describeWine } from '#lib/domain/format.ts';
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

<div class="screen">
	<BandHeader main="Ma collection" sub="{wines.length} bouteilles" />
	<div class="modes" role="group" aria-label="Ranger par">
		{#each options as { id, label } (id)}
			<button class="underlined" aria-pressed={grouping === id} onclick={() => groupBy(id)}>{label}</button>
		{/each}
	</div>
	<div class="atlas">
		<div class="land"><FranceMap selected={[...regionsOf(group.wines)]} {tasted} /></div>
		<div class="names" bind:this={names} onscroll={trackNames} data-group-names>
			{#each groups as { name, stats }, at (name)}
				<div class="name" aria-hidden={at !== index}>
					<h2 class={{ long: name.length > 10 }}>{name}</h2>
					<p>{describeStats(stats)}</p>
				</div>
			{/each}
		</div>
		<div class="arrows">
			<button class="icon-button" aria-label="Groupe précédent" disabled={index === 0} onclick={() => step(-1)}><Icon name="back" /></button>
			<button class="icon-button" aria-label="Groupe suivant" disabled={index === groups.length - 1} onclick={() => step(1)}>
				<Icon name="next" />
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
		/* La page passe derrière le bandeau de reprise, le contenu s'arrête au-dessus. */
		--banner-room: calc(var(--bottom-height) - var(--tab-bar-height));
		height: calc(100svh - var(--tab-bar-height));
		min-height: 540px;
		margin-bottom: calc(-1 * var(--banner-room));
		padding-bottom: var(--banner-room);
		overflow: hidden;
		background: #fff;
		color: #000;
	}
	.screen > :global(*) {
		flex-shrink: 0;
	}
	/* Le rangement est un réglage secondaire : deux mots soulignés, qui laissent la place à la carte. */
	.modes {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: flex-end;
		margin-top: -14px;
		padding-right: calc(var(--gutter) - 8px);
	}
	.screen > .atlas {
		position: relative;
		flex: 1 1 0;
		min-height: 0;
	}
	.land {
		position: absolute;
		inset: 4px 0 92px;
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
		padding: 0 108px 4px var(--gutter);
		scroll-snap-align: center;
		scroll-snap-stop: always;
		view-timeline: --name inline;
		/* Un halo de papier : le nom reste lisible quand il passe sur la carte. */
		text-shadow: 0 0 4px #fff, 0 0 4px #fff, 0 0 8px #fff;
	}
	h2 {
		font-size: clamp(48px, 14vw, 62px);
		line-height: 0.88;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	h2.long {
		white-space: normal;
		font-size: clamp(32px, 10vw, 44px);
		line-height: 0.92;
	}
	.name p {
		margin-top: 6px;
		font: italic 400 18px/1.2 var(--font-accent);
	}
	.arrows {
		position: absolute;
		right: 8px;
		bottom: -2px;
		display: flex;
	}
	.arrows :disabled {
		opacity: 0.3;
		cursor: default;
	}
	.screen > ul {
		position: relative;
		flex: 0 0 41%;
		min-height: 0;
		display: flex;
		overflow: auto hidden;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
		padding: 8px 12px 0;
		scroll-padding-inline: 12px;
	}
	li {
		flex: 0 0 38%;
		min-width: 0;
		scroll-snap-align: start;
		view-timeline: --bottle-light inline;
	}
	ul.few li {
		flex-basis: 50%;
	}
	a {
		display: flex;
		flex-direction: column;
		align-items: center;
		height: 100%;
		padding-bottom: 30px;
		text-align: center;
	}
	li a:focus-visible {
		outline-offset: -3px;
	}
	/* Les bouteilles sont posées sur un filet continu, d'une étagère à l'autre. */
	.bottle {
		flex: 1;
		min-height: 0;
		align-self: stretch;
		display: flex;
		justify-content: center;
		margin-bottom: 10px;
		border-bottom: 1px solid #000;
	}
	h3,
	li p {
		width: 100%;
		padding-inline: 4px;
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
		color: var(--grey-text);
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
	/* Petit téléphone : le nom se resserre pour que la France garde sa place. */
	@media (max-height: 700px) {
		h2 {
			font-size: 46px;
		}
		h2.long {
			font-size: 30px;
		}
		.land {
			bottom: 54px;
		}
		.screen > ul {
			flex-basis: 39%;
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
