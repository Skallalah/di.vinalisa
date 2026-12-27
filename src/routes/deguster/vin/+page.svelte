<script lang="ts">
	import { goto } from '$app/navigation';
	import ChoiceSheet from '#lib/components/ChoiceSheet.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import RegionPicker from '#lib/components/RegionPicker.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import WineGlass from '#lib/components/WineGlass.svelte';
	import { universes } from '#lib/design/universes.ts';
	import { splitGrapes } from '#lib/domain/notebook.ts';
	import type { Scale } from '#lib/domain/robe.ts';
	import type { WineIdentity } from '#lib/domain/tasting-note.ts';
	import { isKnownAppellation, suggestAppellations, suggestGrapes } from '#lib/domain/terroirs.ts';
	import { shrinkPhoto } from '#lib/photo.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { rewardState } from '#lib/state/rewards.svelte.ts';
	import { link } from '#lib/paths.ts';

	const ratings: readonly Scale[] = [1, 2, 3, 4, 5];
	const fields: { key: keyof WineIdentity; label: string; example: string; mode?: 'numeric' | 'decimal'; half?: boolean }[] = [
		{ key: 'estate', label: 'Domaine', example: 'Domaine Le Portail' },
		{ key: 'vintage', label: 'Millésime', example: '2022', mode: 'numeric', half: true },
		{ key: 'price', label: 'Prix en euros', example: '12,50', mode: 'decimal', half: true }
	];

	const draft = $derived(draftState.current);
	let stage = $state({ width: 390, height: 440 });
	let isRatingMissing = $state(false);
	let photoError = $state('');
	let isSaving = false;
	let pendingPhoto: Promise<boolean> | undefined;
	let ratingGroup = $state<HTMLElement>();
	let press: { x: number; y: number } | undefined;

	const framing = $derived.by(() => {
		const width = Math.min((stage.height - 116) / 1.2, stage.width * 0.66);
		return { x: 0.5, y: (108 + width * 0.73) / stage.height, width };
	});

	const region = $derived(draft?.identity.region ?? '');
	const grapes = $derived(splitGrapes(draft?.identity.grape ?? ''));
	let isBlend = $state(splitGrapes(draftState.current?.identity.grape ?? '').length > 1);
	let appellationSheet = $state<ChoiceSheet>();
	let grapeSheet = $state<ChoiceSheet>();

	/** Changer de région retire l'appellation d'une autre région, mais garde celle qu'on a écrite. */
	function chooseRegion(next: string) {
		const appellation = draft?.identity.appellation ?? '';
		const isFromElsewhere =
			isKnownAppellation(appellation, '') && next !== '' && !isKnownAppellation(appellation, next);
		draftState.setIdentity({ region: next, ...(isFromElsewhere && { appellation: '' }) });
	}
	const setGrapes = (names: readonly string[]) => draftState.setIdentity({ grape: names.join(', ') });
	function chooseBlend(next: boolean) {
		isBlend = next;
		if (!next && grapes.length > 1) setGrapes(grapes.slice(0, 1));
	}

	function rate(value: Scale) {
		isRatingMissing = false;
		draftState.setRating(value);
	}
	/** Toucher le verre le remplit jusque-là. */
	function fillTo(event: PointerEvent) {
		if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) return;
		const y = event.clientY - (event.currentTarget as HTMLElement).getBoundingClientRect().top;
		const bowlBottom = framing.y * stage.height + framing.width * 0.5;
		const value = Math.ceil(((bowlBottom - y) / (framing.width * 0.85)) * 5);
		if (value >= 1 && value <= 7) rate(Math.min(5, value) as Scale);
	}
	function pickPhoto(input: HTMLInputElement) {
		const [file] = input.files ?? [];
		input.value = '';
		if (file) pendingPhoto = addPhoto(file);
	}
	async function addPhoto(file: File): Promise<boolean> {
		try {
			const outcome = draftState.setPhoto(await shrinkPhoto(file));
			photoError =
				outcome === 'saved' ? '' : 'Ce téléphone manque de place : la photo sera perdue si tu quittes avant d’enregistrer.';
			return true;
		} catch {
			photoError = 'Cette image ne s’ouvre pas. Choisis une photo JPEG ou PNG.';
			return false;
		}
	}
	/** « OK » sur le clavier du téléphone termine le champ, pas la fiche. */
	function closeKeyboard(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
		if (event.key !== 'Enter') return;
		event.preventDefault();
		event.currentTarget.blur();
	}
	async function save() {
		if (isSaving || !draft) return;
		if (draft.rating === null) {
			isRatingMissing = true;
			ratingGroup?.querySelector('input')?.focus();
			return;
		}
		isSaving = true;
		// Une photo encore en préparation fait partie de la fiche.
		const isPhotoReady = (await pendingPhoto) ?? true;
		pendingPhoto = undefined;
		if (!isPhotoReady || !draft) {
			isSaving = false;
			return;
		}
		draftState.yieldPhotoRoom();
		const saveOutcome = rewardState.watch(() => notebookState.save(draft!)) ?? undefined;
		await goto(link(`/collection/${draft.id}`), { replaceState: true, state: { saveOutcome } });
		// Rien n'a pu être écrit : le brouillon reste la seule copie durable.
		if (saveOutcome !== 'memory-only') draftState.discard();
		isSaving = false;
	}
</script>

<svelte:head><title>Le vin | Di.Vinalisa</title></svelte:head>

{#if draft}
<PageMood universe="taste">
	<!-- Raccourci tactile : les cinq notes juste dessous font la même chose. -->
	<div
		class="stage"
		role="presentation"
		bind:clientWidth={stage.width}
		bind:clientHeight={stage.height}
		onpointerdown={({ clientX: x, clientY: y }) => (press = { x, y })}
		onpointerup={fillTo}
	>
		<WineGlass
			robe={draft.robe}
			mood={universes.taste}
			{framing}
			fill={(draft.rating ?? 0) / 5}
		/>
		<header><TastingHeader main="Le vin" sub="remplis le verre à ton goût" /></header>
	</div>
	<fieldset bind:this={ratingGroup}>
		<legend class="visually-hidden">Ta note</legend>
		{#each ratings as value (value)}
			<label>
				<input
					type="radio"
					name="rating"
					aria-label="{value} sur 5"
					checked={draft.rating === value}
					onchange={() => rate(value)}
				/>
				<span>{value}</span>
			</label>
		{/each}
	</fieldset>
	{#if isRatingMissing}<p class="error" role="alert">Donne une note de 1 à 5 pour enregistrer.</p>{/if}

	<form
		class="on-paper"
		onsubmit={(event) => {
			event.preventDefault();
			save();
		}}
	>
		<h2>L’étiquette</h2>
		<p>Remplis ce que tu connais.</p>
		<RegionPicker value={region} onchange={chooseRegion} />
		<div class="field">
			<span aria-hidden="true">Appellation</span>
			<button type="button" aria-haspopup="dialog" aria-label="Appellation" onclick={() => appellationSheet?.open()}>
				{#if draft.identity.appellation}{draft.identity.appellation}{:else}<i>{region ? `Celles de ${region}` : 'Toutes les régions'}</i>{/if}
			</button>
		</div>
		<div class="field grapes">
			<div class="kinds" role="radiogroup" aria-label="Composition" style:--at={isBlend ? 1 : 0}>
				<button type="button" role="radio" aria-checked={!isBlend} onclick={() => chooseBlend(false)}>Monocépage</button>
				<button type="button" role="radio" aria-checked={isBlend} onclick={() => chooseBlend(true)}>Assemblage</button>
			</div>
			<button type="button" aria-haspopup="dialog" aria-label={isBlend ? 'Cépages' : 'Cépage'} onclick={() => grapeSheet?.open()}>
				{#if grapes.length}
					{#each grapes as grape (grape)}<b>{grape}</b>{/each}
				{:else}<i>{isBlend ? 'Choisis les cépages' : 'Choisis le cépage'}</i>{/if}
			</button>
			{#if isBlend && grapes.length > 1}<p>Le premier est le cépage dominant.</p>{/if}
		</div>
		{#each fields as { key, label, example, mode, half } (key)}
			<label class={['field', { half }]}>
				<span>{label}</span>
				<input
					type="text"
					inputmode={mode}
					maxlength="80"
					autocomplete="off"
					placeholder={example}
					value={draft.identity[key]}
					oninput={(event) => draftState.setIdentity({ [key]: event.currentTarget.value })}
					onkeydown={closeKeyboard}
				/>
			</label>
		{/each}
		<label class="field">
			<span>Commentaire</span>
			<textarea
				rows="3"
				maxlength="600"
				placeholder="Ce que tu veux retenir"
				value={draft.identity.comment}
				oninput={(event) => draftState.setIdentity({ comment: event.currentTarget.value })}
			></textarea>
		</label>
		<div class="photo">
			{#if draft.identity.photo}<img src={link(draft.identity.photo)} alt="Ta bouteille" />{/if}
			<label class="pick">
				{draft.identity.photo ? 'Changer la photo' : 'Ajouter une photo'}
				<input
					class="visually-hidden"
					type="file"
					accept="image/*"
					aria-label="Photo de la bouteille"
					onchange={(event) => pickPhoto(event.currentTarget)}
				/>
			</label>
			{#if draft.identity.photo}
				<button type="button" onclick={() => draftState.setIdentity({ photo: '' })}>Retirer</button>
			{/if}
		</div>
		{#if photoError}<p class="error" role="alert">{photoError}</p>{/if}
		<div class="footer">
			<TastingFooter><button type="submit">Enregistrer</button></TastingFooter>
		</div>
	</form>
</PageMood>
	<ChoiceSheet
		bind:this={appellationSheet}
		title="L’appellation"
		groups={suggestAppellations(region)}
		selected={draft.identity.appellation ? [draft.identity.appellation] : []}
		onchange={([appellation = '']) => draftState.setIdentity({ appellation })}
	/>
	<ChoiceSheet
		bind:this={grapeSheet}
		title={isBlend ? 'Les cépages' : 'Le cépage'}
		groups={suggestGrapes(region, draft.color)}
		selected={grapes}
		isMultiple={isBlend}
		onchange={setGrapes}
	/>
{/if}

<style>
	.stage {
		position: relative;
		height: max(360px, calc((100svh - var(--bottom-height)) * 0.68));
	}
	/* Le décor du verre se fond dans celui de la page. */
	.stage > :global(.glass) {
		mask-image: linear-gradient(#000 80%, transparent);
	}
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 0;
		pointer-events: none;
	}
	fieldset {
		position: relative;
		display: flex;
		justify-content: space-between;
		border: 0;
		margin-top: -58px;
		padding: 58px var(--gutter) 0;
		pointer-events: none;
	}
	fieldset label {
		position: relative;
		display: grid;
		place-items: center;
		width: 58px;
		height: 66px;
		cursor: pointer;
		pointer-events: auto;
	}
	fieldset input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	fieldset span {
		font: 400 42px/1 var(--font-display);
		font-variant-numeric: lining-nums;
		color: var(--text-soft);
		transition:
			scale var(--motion-base) var(--motion-spring),
			color var(--motion-fast);
	}
	fieldset input:checked + span {
		color: var(--accent);
		scale: 1.6;
	}
	fieldset input:focus-visible + span {
		outline: 3px solid currentColor;
		outline-offset: 2px;
	}
	.error {
		padding: 10px var(--gutter) 0;
		font-weight: 700;
		color: var(--accent);
	}
	form {
		display: flex;
		flex-wrap: wrap;
		gap: 20px 18px;
		margin-top: 16px;
		padding: 62px var(--gutter) 30px;
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	form > :not(.half) {
		flex-basis: 100%;
	}
	form .error {
		padding: 0;
	}
	h2 {
		font-size: 38px;
		letter-spacing: -0.025em;
	}
	h2 + p {
		margin-top: -16px;
	}
	.field > button,
	.field :is(input, textarea) {
		text-align: left;
	}
	.field > button {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}
	.field i {
		font-style: normal;
		color: #766a64;
	}
	.grapes b {
		padding: 5px 15px 7px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 400;
		font-size: 21px;
		line-height: 1.2;
	}
	.grapes p {
		margin-top: 8px;
		font-size: 14px;
	}
	/* Le curseur glisse d'un choix à l'autre. */
	.kinds {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		margin-bottom: 10px;
		border-radius: 26px;
		background: var(--color-linen);
	}
	.kinds::before {
		content: '';
		position: absolute;
		inset: 4px 50% 4px 4px;
		border-radius: 22px;
		background: var(--accent);
		transform: translateX(calc(var(--at) * (100% + 4px)));
		transition: transform 420ms var(--motion-spring);
	}
	.kinds button {
		position: relative;
		min-height: 52px;
		font-weight: 700;
		transition: color var(--motion-base);
	}
	.kinds [aria-checked='true'] {
		color: var(--on-accent);
	}
	.field > span {
		display: block;
		font-size: 14px;
		font-weight: 700;
	}
	.half {
		flex: 1 1 120px;
		min-width: 0;
	}
	/* On écrit dans la typo des étiquettes. */
	.field > button,
	.field :is(input, textarea) {
		appearance: none;
		display: block;
		width: 100%;
		min-height: 48px;
		padding: 4px 0;
		border: 0;
		border-bottom: 2px solid var(--color-grey);
		border-radius: 0;
		background: none;
		color: var(--color-ink);
		font: 400 25px/1.3 var(--font-display);
		letter-spacing: -0.015em;
	}
	.field :is(input, textarea):focus {
		outline: 0;
		border-color: var(--accent);
	}
	.field ::placeholder {
		color: #766a64;
		opacity: 1;
	}
	textarea {
		resize: none;
		field-sizing: content;
	}
	.photo {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.photo img {
		width: 84px;
		height: 112px;
		object-fit: cover;
		border-radius: 10px;
	}
	.pick,
	.photo button {
		display: grid;
		place-items: center;
		min-height: 48px;
		font-weight: 700;
		cursor: pointer;
	}
	.pick {
		padding-inline: 22px;
		border-radius: 999px;
		border: 2px solid var(--accent);
		color: var(--accent);
	}
	.pick:focus-within {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}
</style>
