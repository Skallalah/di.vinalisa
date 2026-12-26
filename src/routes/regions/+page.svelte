<script lang="ts" module>
	/** On retrouve la carte là où on l'a laissée. */
	let lastRegion = '';
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import RegionAtlas from '#lib/components/guide/RegionAtlas.svelte';
	import { eveningMood, wineMoods } from '#lib/design/palettes.ts';
	import { countTasted, isDocumented, regionGuides, regionSlug } from '#lib/domain/region-guide.ts';
	import { regionNames, type RegionName } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	let selected = $state<RegionName | ''>(lastRegion as RegionName | '');
	let names: HTMLElement;
	const counts = $derived(countTasted(notebookState.wines));
	const tasted = $derived(new Set(counts.keys()));
	const guide = $derived(selected ? regionGuides[selected] : undefined);
	const mood = $derived(guide ? wineMoods[guide.mood] : eveningMood);
	const count = $derived(counts.get(selected) ?? 0);

	/** Un premier appui choisit, un second ouvre. */
	function touch(name: RegionName) {
		if (name === selected && isDocumented(name)) return goto(`/regions/${regionSlug(name)}`);
		selected = name;
		lastRegion = name;
	}
	$effect(() => {
		const chosen = names.querySelector<HTMLElement>('[aria-pressed="true"]');
		const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
		if (selected && chosen) names.scrollTo({ left: chosen.offsetLeft - (names.clientWidth - chosen.offsetWidth) / 2, behavior });
	});
</script>

<svelte:head><title>Régions | Di.Vinalisa</title></svelte:head>

<div class="screen" style:color={mood.textColor}>
	<LivingGradient palette={mood.palette} />
	<div class="map"><RegionAtlas {selected} {tasted} isDark={mood.isDark} onselect={touch} /></div>
	<header><BrandTitle main="Les régions" sub="du vignoble français" /></header>
	<div class="card" aria-live="polite">
		{#if selected}
			{#key selected}
				<div class="story">
					<h2 class={{ long: selected.length > 10 }}>{selected}</h2>
					<p>{guide?.summary ?? 'Cette fiche est à venir.'}</p>
					<div class="line">
						<span>{count ? `${count} ${count > 1 ? 'bouteilles goûtées' : 'bouteille goûtée'}` : 'Pas encore goûtée'}</span>
						{#if guide}
							<a href="/regions/{regionSlug(selected)}" style:background={mood.textColor} style:color={mood.isDark ? '#651B1B' : '#fff'}>
								Explorer<span class="visually-hidden"> {selected}</span>
							</a>
						{/if}
					</div>
				</div>
			{/key}
		{:else}
			<div class="story">
				<h2>{tasted.size} sur {regionNames.length}</h2>
				<p>régions déjà goûtées, en clair sur la carte. Touche une région pour l’approcher.</p>
			</div>
		{/if}
	</div>
	<div class="names" role="group" aria-label="Choisir une région" bind:this={names}>
		{#each regionNames as name (name)}
			<button aria-pressed={name === selected} onclick={() => touch(name)}>{name}</button>
		{/each}
	</div>
</div>

<style>
	.screen {
		--banner-room: calc(var(--bottom-height) - var(--tab-bar-height));
		position: relative;
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--tab-bar-height));
		min-height: 520px;
		margin-bottom: calc(-1 * var(--banner-room));
		padding-bottom: calc(18px + var(--banner-room));
		overflow: hidden;
		transition: color var(--motion-slow);
	}
	.map {
		position: absolute;
		inset: 70px 0 calc(150px + var(--banner-room));
	}
	header {
		position: relative;
		padding: calc(22px + env(safe-area-inset-top)) var(--gutter) 0;
		pointer-events: none;
	}
	.card {
		position: relative;
		margin-top: auto;
		padding-inline: var(--gutter);
		pointer-events: none;
	}
	.story {
		animation: arrive var(--motion-slow) var(--motion-ease-out);
	}
	h2 {
		font-size: clamp(56px, 18vw, 86px);
		line-height: 0.88;
		letter-spacing: -0.05em;
	}
	.long {
		font-size: clamp(38px, 11.800vw, 56px);
	}
	.story p {
		max-width: 32ch;
		margin-top: 10px;
		font: italic 400 21px/1.2 var(--font-accent);
	}
	.line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 50px;
		margin-top: 12px;
		font-weight: 700;
	}
	.line a {
		display: grid;
		place-items: center;
		min-height: 50px;
		padding-inline: 28px;
		border-radius: 999px;
		font-weight: 800;
		pointer-events: auto;
	}
	.names {
		position: relative;
		display: flex;
		flex: none;
		margin-top: 8px;
		padding-inline: calc(var(--gutter) - 12px);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.names button {
		position: relative;
		flex: none;
		min-height: 48px;
		padding-inline: 12px;
		font-weight: 600;
		white-space: nowrap;
	}
	.names button::after {
		content: '';
		position: absolute;
		inset: auto 12px 8px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	.names [aria-pressed='true'] {
		font-weight: 800;
	}
	.names [aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(-30px);
		}
	}
</style>
