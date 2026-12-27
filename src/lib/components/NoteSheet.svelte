<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { paperMood } from '#lib/design/palettes.ts';
	import { findAromas } from '#lib/domain/aromas.ts';
	import { describeWine, formatDay } from '#lib/domain/format.ts';
	import { noteToDraft, noteToWine } from '#lib/domain/notebook.ts';
	import { computeRobeAppearance, robeHues } from '#lib/domain/robe.ts';
	import type { TastingNote } from '#lib/domain/tasting-note.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import AromaTile, { customColor } from './AromaTile.svelte';
	import FinishCurve from './FinishCurve.svelte';
	import FinishLength from './FinishLength.svelte';
	import Icon from './Icon.svelte';
	import PalateDiagram from './PalateDiagram.svelte';
	import WineFacts from './WineFacts.svelte';
	import WineGlass from './WineGlass.svelte';

	/** Ma fiche de dégustation : le verre, la bouche, les arômes, puis l'étiquette. */
	let { note }: { note: TastingNote } = $props();

	const wine = $derived(noteToWine(note));
	const aromas = $derived([
		...findAromas(note.aromas),
		...note.customAromas.map((label) => ({ id: undefined, label, colorHex: customColor(label) }))
	]);
	const hue = $derived(robeHues[note.color].find((option) => option.id === note.robe.hue));
	const outcome = $derived(page.state.saveOutcome);
	let stage = $state({ width: 390, height: 780 });
	let titleHeight = $state(180);
	let isReplacing = $state(false);

	const framing = $derived.by(() => {
		const room = stage.height - titleHeight - 40;
		const width = Math.min(room / 1.35, stage.width * 0.72);
		// Le verre se décale un peu : le chiffre de la note tient à côté de son pied.
		return { x: 0.43, y: (titleHeight + 10 + width * 0.73) / stage.height, width };
	});

	function modify() {
		const other = draftState.current;
		if (other && other.id !== note.id && !isReplacing) {
			isReplacing = true;
			return;
		}
		// Des changements déjà commencés sur cette fiche se reprennent tels quels.
		if (other?.id !== note.id) draftState.resume(noteToDraft(note));
		goto('/deguster/vin');
	}
</script>

<article>
	{#if outcome && outcome !== 'saved'}
		<p class="warning" role="status">
			{outcome === 'saved-without-photo'
				? 'Fiche enregistrée sans sa photo : ce téléphone n’a plus assez de place.'
				: 'Ce téléphone n’a pas pu enregistrer la fiche. Elle disparaîtra si tu fermes l’app.'}
		</p>
	{/if}
	<div class="stage" bind:clientWidth={stage.width} bind:clientHeight={stage.height}>
		<WineGlass robe={note.robe} mood={paperMood} {framing} fill={note.rating / 5} pourOnStart />
		<a class="icon-button back" href="/collection" aria-label="Retour à la collection"><Icon name="back" /></a>
		<header bind:clientHeight={titleHeight}>
			<h1 class={{ long: wine.title.length > 12 }}>{wine.title}</h1>
			<p>{describeWine(wine) || `Goûté le ${formatDay(note.startedAt)}`}</p>
		</header>
		<p class="rating" data-rating><strong>{note.rating}</strong> sur 5</p>
	</div>

	<section class="palate">
		<h2>En bouche</h2>
		<div class="diagram">
			<PalateDiagram color={note.color} palate={note.palate} colorHex={computeRobeAppearance(note.robe).colorHex} />
		</div>
	</section>
	<section class="after">
		<h2>Et après</h2>
		<div class="finish"><FinishLength finish={note.finish} /></div>
		<div class="curve"><FinishCurve finish={note.finish} colorHex={computeRobeAppearance(note.robe).colorHex} /></div>
	</section>
	{#if aromas.length}
		<section class="aromas black">
			<h2>Au nez</h2>
			<ul>
				{#each aromas as aroma (aroma.label)}<li><AromaTile {...aroma} isChosen /></li>{/each}
			</ul>
		</section>
	{/if}
	<section class="label">
		{#if note.identity.comment.trim()}<blockquote>{note.identity.comment}</blockquote>{/if}
		{#if note.identity.photo}<img src={note.identity.photo} alt="Ta bouteille" />{/if}
		<div class="facts"><WineFacts {wine} extra={[['Robe', hue?.label], ['Goûté le', formatDay(note.startedAt)]]} /></div>
		{#if isReplacing}
			<p role="alert">Une autre fiche est en cours. Modifier celle-ci l’effacera.</p>
		{/if}
		<button class="button" onclick={modify}>{isReplacing ? 'Remplacer la fiche en cours' : 'Modifier'}</button>
	</section>
</article>

<style>
	article {
		background: #fff;
		color: #000;
	}
	/* La planche photographiée : le verre seul sur le papier. */
	.stage {
		position: relative;
		height: calc(100svh - var(--bottom-height));
		min-height: 500px;
		overflow: hidden;
	}
	.back {
		position: absolute;
		top: calc(10px + env(safe-area-inset-top));
		left: 10px;
		z-index: 1;
	}
	header {
		position: relative;
		padding: calc(60px + env(safe-area-inset-top)) var(--gutter) 6px;
		pointer-events: none;
	}
	h1 {
		font-size: clamp(60px, 21vw, 102px);
		line-height: 0.88;
		letter-spacing: -0.05em;
		overflow-wrap: break-word;
	}
	h1.long {
		font-size: clamp(40px, 12.5vw, 60px);
		line-height: 0.92;
	}
	header p {
		margin-top: 8px;
		font: italic 400 22px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	.rating {
		position: absolute;
		bottom: 30px;
		right: var(--gutter);
		font: italic 400 22px/1 var(--font-accent);
		pointer-events: none;
	}
	.rating strong {
		font: 400 150px/0.7 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	/* Petit écran : le chiffre se réduit pour ne pas mordre sur le vin. */
	@media (max-height: 700px) {
		.rating strong {
			font-size: 104px;
		}
	}
	.warning {
		position: relative;
		padding: calc(16px + env(safe-area-inset-top)) var(--gutter) 16px;
		background: #000;
		color: #fff;
		font-weight: 600;
	}
	/* Des blocs de magazine, coupés en biais, qui mordent l'un sur l'autre. */
	section {
		position: relative;
		margin-top: -28px;
		padding: 64px var(--gutter) 56px;
		overflow: clip;
		clip-path: polygon(0 28px, 100% 0, 100% 100%, 0 100%);
	}
	.palate,
	.label {
		background: #fff;
	}
	.after {
		background: var(--grey-2);
	}
	.aromas {
		clip-path: polygon(0 0, 100% 28px, 100% 100%, 0 100%);
	}
	h2 {
		font: italic 800 40px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.diagram {
		position: relative;
		height: 400px;
		margin-inline: calc(-1 * var(--gutter));
	}
	.finish {
		position: relative;
		margin-top: 30px;
	}
	.curve {
		position: relative;
		height: 240px;
		margin-inline: calc(-1 * var(--gutter));
	}
	ul {
		--icon-size: 82px;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 22px 8px;
		margin-top: 30px;
	}
	.label {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: 30px;
		padding-bottom: 50px;
	}
	blockquote {
		justify-self: stretch;
		padding-block: 24px;
		border-block: 1px solid var(--grey-3);
		font: italic 400 30px/1.2 var(--font-accent);
		color: var(--color-wine);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
	img {
		width: calc(100% + 2 * var(--gutter));
		max-width: none;
		max-height: 560px;
		margin-inline: calc(-1 * var(--gutter));
		object-fit: cover;
	}
	.facts {
		justify-self: stretch;
	}
	.facts :global(dl) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 18px;
	}
	.facts :global(dl > div) {
		padding-block: 12px;
		border-top: 1px solid var(--grey-3);
	}
</style>
