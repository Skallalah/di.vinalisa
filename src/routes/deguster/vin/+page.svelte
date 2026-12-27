<script lang="ts">
	import { goto } from '$app/navigation';
	import ChoiceSheet from '#lib/components/ChoiceSheet.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PriceIcon from '#lib/components/PriceIcon.svelte';
	import RatingBloom from '#lib/components/RatingBloom.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import VintageWheel from '#lib/components/evening/VintageWheel.svelte';
	import CountryMap from '#lib/components/guide/CountryMap.svelte';
	import { motion } from '#lib/design/tokens.ts';
	import { priceRangeNames } from '#lib/domain/format.ts';
	import { parseVintage, readPriceRange, splitGrapes } from '#lib/domain/notebook.ts';
	import { ratingWords } from '#lib/domain/rating.ts';
	import type { Scale } from '#lib/domain/robe.ts';
	import { isKnownAppellation, suggestAppellations, suggestGrapes } from '#lib/domain/terroirs.ts';
	import type { PriceRange } from '#lib/domain/wine.ts';
	import { shrinkPhoto } from '#lib/photo.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { rewardState } from '#lib/state/rewards.svelte.ts';
	import { link } from '#lib/paths.ts';

	const ratings: readonly Scale[] = [1, 2, 3, 4, 5];
	const prices = Object.entries(priceRangeNames) as [PriceRange, string][];
	const thisYear = new Date().getFullYear();

	const draft = $derived(draftState.current);
	let isRatingMissing = $state(false);
	let photoError = $state('');
	let isSaving = false;
	let pendingPhoto: Promise<boolean> | undefined;
	let ratingGroup = $state<HTMLElement>();

	const region = $derived(draft?.identity.region ?? '');
	const grapes = $derived(splitGrapes(draft?.identity.grape ?? ''));
	const vintage = $derived(parseVintage(draft?.identity.vintage ?? '') ?? null);
	const years = $derived.by(() => {
		const first = Math.min(1980, vintage ?? thisYear);
		return Array.from({ length: Math.max(thisYear, vintage ?? 0) - first + 1 }, (_, index) => first + index);
	});
	const price = $derived(readPriceRange(draft?.identity.price ?? ''));
	let isBlend = $state(splitGrapes(draftState.current?.identity.grape ?? '').length > 1);
	let appellationSheet = $state<ChoiceSheet>();
	let grapeSheet = $state<ChoiceSheet>();

	/** Toucher la région choisie la retire. En choisir une autre propose aussitôt ses appellations. */
	function pickRegion(name: string) {
		if (name === region) return chooseRegion('');
		chooseRegion(name);
		// Le temps de voir la région se remplir sur la carte.
		if (!draft?.identity.appellation) setTimeout(() => appellationSheet?.open(), motion.base);
	}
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
			ratingGroup?.scrollIntoView({ block: 'center' });
			ratingGroup?.querySelector('input')?.focus({ preventScroll: true });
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

<svelte:head><title>Mon avis | Di.Vinalisa</title></svelte:head>

{#if draft}
<PageMood universe="tasting">
	<header><TastingHeader main="Mon avis" sub="ta proposition, puis ta note" /></header>
	<form
		onsubmit={(event) => {
			event.preventDefault();
			save();
		}}
	>
		<section class="proposal on-paper" aria-labelledby="proposal">
			<h2 id="proposal">Ma proposition</h2>
			<div class="map"><CountryMap isChoice tasted={new Set([region])} onopen={pickRegion} /></div>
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
			<label class="field">
				<span>Domaine</span>
				<input
					type="text"
					maxlength="80"
					autocomplete="off"
					placeholder="Domaine Le Portail"
					value={draft.identity.estate}
					oninput={(event) => draftState.setIdentity({ estate: event.currentTarget.value })}
					onkeydown={closeKeyboard}
				/>
			</label>
			<div class="wheel">
				<span class="caption" aria-hidden="true">Millésime</span>
				<VintageWheel
					{years}
					value={vintage}
					onchange={(year) => draftState.setIdentity({ vintage: String(year) })}
					onclear={() => draftState.setIdentity({ vintage: '' })}
				/>
			</div>
			<div role="group" aria-label="Prix">
				<span class="caption" aria-hidden="true">Prix</span>
				<div class="prices">
					{#each prices as [range, name] (range)}
						<button type="button" aria-pressed={price === range} onclick={() => draftState.setIdentity({ price: price === range ? '' : range })}>
							<PriceIcon {range} />{name}
						</button>
					{/each}
				</div>
			</div>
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
		</section>
		<section aria-labelledby="rating">
			<h2 id="rating">Ma note</h2>
			<div class="bloom"><RatingBloom rating={draft.rating} /></div>
			<p class="word" role="status">{#key draft.rating}<em>{draft.rating ? ratingWords[draft.rating] : 'De 1 à 5, au plaisir'}</em>{/key}</p>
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
			<label class="field">
				<span>Commentaire</span>
				<textarea
					rows="2"
					maxlength="600"
					placeholder="Ce que tu veux retenir"
					value={draft.identity.comment}
					oninput={(event) => draftState.setIdentity({ comment: event.currentTarget.value })}
				></textarea>
			</label>
			<button class="save" type="submit">Enregistrer</button>
			<TastingFooter />
		</section>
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
		groups={suggestGrapes(region, draft.color, { appellation: draft.identity.appellation, isSingle: !isBlend })}
		selected={grapes}
		isMultiple={isBlend}
		onchange={setGrapes}
	/>
{/if}

<style>
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 18px;
	}
	section {
		position: relative;
		display: grid;
		gap: 26px;
		padding: 40px var(--gutter) 30px;
	}
	section > :global(*) {
		min-width: 0;
	}
	/* Les bandeaux inclinés de la charte. */
	.proposal {
		padding-block: 54px 62px;
		clip-path: polygon(0 26px, 100% 0, 100% calc(100% - 26px), 0 100%);
	}
	.map {
		margin: -6px calc(-1 * var(--gutter)) 0;
	}
	.bloom {
		width: min(74%, 290px);
		margin: -14px auto -18px;
	}
	.word {
		min-height: 36px;
		text-align: center;
		font: italic 400 32px/1.1 var(--font-accent);
		color: var(--title);
		margin-top: -14px;
	}
	.word em {
		display: inline-block;
		animation: settle 620ms var(--motion-ease-out);
	}
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
	fieldset {
		display: flex;
		justify-content: space-between;
		border: 0;
	}
	fieldset label {
		position: relative;
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		cursor: pointer;
	}
	fieldset input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	fieldset span {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		border-radius: 50%;
		font: 400 32px/1 var(--font-display);
		font-variant-numeric: lining-nums;
		box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--accent) 45%, transparent);
		color: var(--accent);
		transition:
			background var(--motion-base),
			color var(--motion-base);
	}
	fieldset input:checked + span {
		background: var(--accent);
		color: var(--on-accent);
	}
	fieldset input:focus-visible + span {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}
	fieldset input:focus-visible:checked + span {
		outline-color: var(--accent);
	}
	.error {
		font-weight: 700;
		color: var(--accent);
	}
	.caption {
		display: block;
		font-size: 14px;
		font-weight: 700;
	}
	.wheel {
		--wheel-rule: rgb(101 27 27 / 0.35);
		--wheel-ground: var(--accent);
		--wheel-ink: var(--on-accent);
	}
	.wheel .caption {
		margin-bottom: 8px;
	}
	.prices {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		margin-top: 8px;
	}
	.prices button {
		display: grid;
		justify-items: center;
		gap: 8px;
		padding: 14px 4px 12px;
		border-radius: 18px;
		color: var(--accent);
		font-size: 14px;
		font-weight: 700;
		transition:
			background var(--motion-base),
			color var(--motion-base);
	}
	.prices [aria-pressed='true'] {
		background: var(--accent);
		color: var(--on-accent);
	}
	.save {
		min-height: 56px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 17px;
		font-weight: 700;
	}
	h2 {
		color: var(--title);
		font-size: 38px;
		letter-spacing: -0.025em;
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
	/* On écrit dans la typo des étiquettes. */
	.field > button,
	.field :is(input, textarea) {
		appearance: none;
		display: block;
		width: 100%;
		min-height: 48px;
		padding: 4px 0;
		border: 0;
		border-bottom: 2px solid color-mix(in srgb, var(--color-brown) 55%, transparent);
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
