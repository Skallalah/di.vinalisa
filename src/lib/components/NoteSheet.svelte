<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { universes } from '#lib/design/universes.ts';
	import { findAromas } from '#lib/domain/aromas.ts';
	import { describeWine, formatDay } from '#lib/domain/format.ts';
	import { noteToDraft, noteToWine } from '#lib/domain/notebook.ts';
	import { ratingWords } from '#lib/domain/rating.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { computeRobeAppearance, robeHues } from '#lib/domain/robe.ts';
	import type { TastingNote } from '#lib/domain/tasting-note.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import AromaTile from './AromaTile.svelte';
	import FinishCurve from './FinishCurve.svelte';
	import FinishLength from './FinishLength.svelte';
	import Icon from './Icon.svelte';
	import PageMood from './PageMood.svelte';
	import PalateDiagram from './PalateDiagram.svelte';
	import RatingBloom from './RatingBloom.svelte';
	import RegionMiniMap from './library/RegionMiniMap.svelte';
	import WineFacts from './WineFacts.svelte';
	import WineGlass from './WineGlass.svelte';
	import { link } from '#lib/paths.ts';

	/** Ma fiche de dégustation, dans l'ordre où elle s'est remplie : robe, structure, longueur, arômes, avis. */
	let { note }: { note: TastingNote } = $props();

	const wine = $derived(noteToWine(note));
	const aromas = $derived([
		...findAromas(note.aromas),
		...note.customAromas.map((label) => ({ id: undefined, label }))
	]);
	const hue = $derived(robeHues[note.color].find((option) => option.id === note.robe.hue));
	const colorHex = $derived(computeRobeAppearance(note.robe).colorHex);
	const robe = $derived([['Intensité', note.robe.intensity], ['Limpidité', note.robe.clarity], ['Viscosité', note.robe.viscosity]] as const);
	const region = $derived(regionNames.find((name) => name === wine.region));
	const outcome = $derived(page.state.saveOutcome);
	let stage = $state({ width: 390, height: 780 });
	let titleHeight = $state(180);
	let isReplacing = $state(false);

	const framing = $derived.by(() => {
		const room = stage.height - titleHeight - 40;
		const width = Math.min(room / 1.35, stage.width * 0.8);
		return { x: 0.5, y: (titleHeight + 10 + width * 0.73) / stage.height, width };
	});

	function modify() {
		const other = draftState.current;
		if (other && other.id !== note.id && !isReplacing) {
			isReplacing = true;
			return;
		}
		// Des changements déjà commencés sur cette fiche se reprennent tels quels.
		if (other?.id !== note.id) draftState.resume(noteToDraft(note));
		goto(link('/deguster/vin'));
	}
</script>

<PageMood universe="tasting">
<article>
	{#if outcome && outcome !== 'saved'}
		<p class="warning" role="status">
			{outcome === 'saved-without-photo'
				? 'Fiche enregistrée sans sa photo : ce téléphone n’a plus assez de place.'
				: 'Ce téléphone n’a pas pu enregistrer la fiche. Elle disparaîtra si tu fermes l’app.'}
		</p>
	{/if}
	<div class="stage" bind:clientWidth={stage.width} bind:clientHeight={stage.height}>
		<WineGlass robe={note.robe} mood={universes.tasting} {framing} pourOnStart />
		<a class="back" href={link('/collection')} aria-label="Retour à la collection"><Icon name="back" /></a>
		<header bind:clientHeight={titleHeight}>
			<h1 class={{ long: wine.title.length > 12 }}>{wine.title}</h1>
			<p>{describeWine(wine) || `Goûté le ${formatDay(note.startedAt)}`}</p>
		</header>
		<div class="rating">
			<RatingBloom rating={note.rating} />
			<p class="visually-hidden" data-rating>{note.rating} sur 5</p>
			<em>{ratingWords[note.rating]}</em>
		</div>
	</div>

	<section class="robe">
		<h2>La robe</h2>
		<p>{hue?.label}</p>
		<dl>
			{#each robe as [name, value] (name)}
				<div><dt>{name}</dt><dd aria-label="{value} sur 5">{#each { length: 5 }, index (index)}<i class={{ full: index < value }}></i>{/each}</dd></div>
			{/each}
		</dl>
	</section>
	<section>
		<h2>La structure</h2>
		<div class="diagram"><PalateDiagram color={note.color} palate={note.palate} {colorHex} /></div>
	</section>
	<section>
		<h2>La longueur</h2>
		<div class="finish"><FinishLength finish={note.finish} /></div>
		<div class="curve"><FinishCurve finish={note.finish} {colorHex} /></div>
	</section>
	{#if aromas.length}
		<section class="aromas">
			<h2>Les arômes</h2>
			<ul>
				{#each aromas as aroma (aroma.label)}<li><AromaTile {...aroma} isChosen /></li>{/each}
			</ul>
		</section>
	{/if}
	<section class="label on-paper">
		<h2>Mon avis</h2>
		{#if note.identity.comment.trim()}<blockquote>{note.identity.comment}</blockquote>{/if}
		<div class="proposal">
			<h3>Ma proposition</h3>
			{#if region}<div class="map"><RegionMiniMap {region} size={124} /></div>{/if}
			<WineFacts {wine} extra={[['Goûté le', formatDay(note.startedAt)]]} />
		</div>
		{#if note.identity.photo}<img src={link(note.identity.photo)} alt="Ta bouteille" />{/if}
		{#if isReplacing}
			<p role="alert">Une autre fiche est en cours. Modifier celle-ci l’effacera.</p>
		{/if}
		<button onclick={modify}>{isReplacing ? 'Remplacer la fiche en cours' : 'Modifier'}</button>
	</section>
</article>
</PageMood>

<style>
	.stage {
		position: relative;
		height: calc(100svh - var(--bottom-height));
		min-height: 500px;
		overflow: hidden;
	}
	/* Le décor du verre se fond dans celui de la page. */
	.stage > :global(.glass) {
		mask-image: linear-gradient(#000 78%, transparent);
	}
	.back {
		position: absolute;
		top: calc(14px + env(safe-area-inset-top));
		left: 12px;
		z-index: 1;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: rgb(0 0 0 / 0.32);
		color: #fff;
	}
	header {
		position: relative;
		padding: calc(64px + env(safe-area-inset-top)) var(--gutter) 6px;
		text-align: center;
		pointer-events: none;
	}
	h1 {
		font-size: clamp(56px, 19vw, 92px);
		line-height: 0.9;
		letter-spacing: -0.045em;
	}
	h1.long {
		font-size: clamp(38px, 11.500vw, 56px);
	}
	header p {
		margin-top: 10px;
		font-weight: 600;
	}
	.rating {
		position: absolute;
		right: 14px;
		bottom: 26px;
		width: 142px;
		text-align: center;
		pointer-events: none;
	}
	.rating em {
		display: block;
		margin-top: -4px;
		font: italic 400 21px/1 var(--font-accent);
		color: var(--title);
	}
	.warning {
		position: relative;
		padding: calc(16px + env(safe-area-inset-top)) var(--gutter) 16px;
		background: var(--color-ink);
		color: #fff;
		font-weight: 600;
	}
	section {
		position: relative;
		padding: 26px var(--gutter) 30px;
		overflow: clip;
	}
	/* Les bandeaux inclinés de la charte. */
	.label {
		margin-top: 10px;
		padding-block: 58px 46px;
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	h2 {
		position: relative;
		font-size: 42px;
		letter-spacing: -0.03em;
	}
	.robe {
		padding-top: 4px;
	}
	.robe p {
		font: italic 400 27px/1.2 var(--font-accent);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin-top: 16px;
	}
	dt {
		font-size: 14px;
		font-weight: 600;
	}
	dd {
		display: flex;
		gap: 5px;
		margin-top: 8px;
	}
	dd i {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px var(--accent);
	}
	.full {
		background: var(--accent);
	}
	.proposal {
		position: relative;
		width: 100%;
	}
	h3 {
		margin-bottom: 18px;
		font: italic 400 27px/1.1 var(--font-accent);
	}
	.map {
		--land: #dccfc6;
		position: absolute;
		top: 0;
		right: 0;
	}
	.diagram {
		position: relative;
		height: 400px;
		margin-inline: calc(-1 * var(--gutter));
	}
	.finish {
		position: relative;
		margin-top: 26px;
	}
	.curve {
		position: relative;
		height: 300px;
		margin-inline: calc(-1 * var(--gutter));
	}
	ul {
		--icon-size: 58px;
		position: relative;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 18px 4px;
		margin-top: 22px;
	}
	.label {
		display: grid;
		justify-items: start;
		gap: 30px;
	}
	blockquote {
		font: italic 400 30px/1.2 var(--font-accent);
		color: var(--color-wine);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
	img {
		width: 100%;
		max-height: 520px;
		object-fit: cover;
		border-radius: 4px;
	}
	button {
		min-height: 48px;
		padding: 0 26px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
	}
</style>
