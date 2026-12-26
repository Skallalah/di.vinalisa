<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { aromaPalette, robeMoods, wineMoods } from '#lib/design/palettes.ts';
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
	import LivingGradient from './LivingGradient.svelte';
	import PalateDiagram from './PalateDiagram.svelte';
	import WineFacts from './WineFacts.svelte';
	import WineGlass from './WineGlass.svelte';

	/** Ma fiche de dégustation : le verre, la bouche, les arômes, puis l'étiquette. */
	let { note }: { note: TastingNote } = $props();

	const wine = $derived(noteToWine(note));
	const mood = $derived(wineMoods[note.color]);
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
	<div class="stage" style:color={mood.textColor} bind:clientWidth={stage.width} bind:clientHeight={stage.height}>
		<WineGlass robe={note.robe} {mood} {framing} fill={note.rating / 5} pourOnStart />
		<a class="back" href="/collection" aria-label="Retour à la collection"><Icon name="back" /></a>
		<header bind:clientHeight={titleHeight}>
			<h1 class={{ long: wine.title.length > 12 }}>{wine.title}</h1>
			<p>{describeWine(wine) || `Goûté le ${formatDay(note.startedAt)}`}</p>
		</header>
		<p class="rating" data-rating><strong>{note.rating}</strong> sur 5</p>
	</div>

	<section class="palate">
		<LivingGradient palette={robeMoods[note.color].palette} />
		<h2>En bouche</h2>
		<div class="diagram">
			<PalateDiagram color={note.color} palate={note.palate} colorHex={computeRobeAppearance(note.robe).colorHex} />
		</div>
		<h2>Et après</h2>
		<div class="finish"><FinishLength finish={note.finish} /></div>
		<div class="curve"><FinishCurve finish={note.finish} colorHex={computeRobeAppearance(note.robe).colorHex} /></div>
	</section>
	{#if aromas.length}
		<section class="aromas">
			<LivingGradient palette={aromaPalette(robeMoods[note.color], aromas)} />
			<h2>Au nez</h2>
			<ul>
				{#each aromas as aroma (aroma.label)}<li><AromaTile {...aroma} isChosen /></li>{/each}
			</ul>
		</section>
	{/if}
	<section class="label">
		{#if note.identity.comment.trim()}<blockquote>{note.identity.comment}</blockquote>{/if}
		{#if note.identity.photo}<img src={note.identity.photo} alt="Ta bouteille" />{/if}
		<WineFacts {wine} extra={[['Robe', hue?.label], ['Goûté le', formatDay(note.startedAt)]]} />
		{#if isReplacing}
			<p role="alert">Une autre fiche est en cours. Modifier celle-ci l’effacera.</p>
		{/if}
		<button onclick={modify}>{isReplacing ? 'Remplacer la fiche en cours' : 'Modifier'}</button>
	</section>
</article>

<style>
	.stage {
		position: relative;
		height: calc(100svh - var(--bottom-height));
		min-height: 500px;
		overflow: hidden;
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
		background: var(--color-ink);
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
		bottom: 34px;
		right: var(--gutter);
		font: italic 400 22px/1 var(--font-accent);
		pointer-events: none;
	}
	.rating strong {
		font: 400 104px/0.7 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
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
		padding: 46px var(--gutter) 50px;
		overflow: clip;
	}
	/* Les bandeaux inclinés de la charte. */
	.palate,
	.aromas,
	.label {
		margin-top: -26px;
		padding-top: 60px;
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	.aromas {
		clip-path: polygon(0 0, 100% 26px, 100% 100%, 0 100%);
	}
	h2 {
		position: relative;
		font-size: 42px;
		letter-spacing: -0.03em;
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
		height: 230px;
		margin-inline: calc(-1 * var(--gutter));
	}
	ul {
		--icon-size: 74px;
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 18px 8px;
		margin-top: 22px;
	}
	.label {
		display: grid;
		justify-items: start;
		gap: 30px;
		background: var(--color-paper);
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
