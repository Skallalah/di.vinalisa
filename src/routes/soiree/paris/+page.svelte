<script lang="ts">
	import { goto } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import BetChoice from '#lib/components/evening/BetChoice.svelte';
	import EveningFrame from '#lib/components/evening/EveningFrame.svelte';
	import MainAction from '#lib/components/evening/MainAction.svelte';
	import MaskedBottle from '#lib/components/evening/MaskedBottle.svelte';
	import VintageWheel from '#lib/components/evening/VintageWheel.svelte';
	import { meId, setGuess, submit, type Guess } from '#lib/domain/evening.ts';
	import { guessOptions } from '#lib/domain/evening-options.ts';
	import type { Scale } from '#lib/domain/robe.ts';
	import { blindNoteState, eveningState } from '#lib/state/evening.svelte.ts';

	const ratings: readonly Scale[] = [1, 2, 3, 4, 5];
	const evening = $derived(blindNoteState.current && eveningState.current);
	const wine = $derived(evening?.wines[evening.round]);
	const options = $derived(evening && wine && guessOptions(wine, evening.id));
	const rating = $derived(blindNoteState.current?.rating ?? null);
	const bet = (patch: Partial<Guess>) => eveningState.apply((current) => setGuess(current, patch));

	async function placeBets() {
		if (!evening || rating === null) return;
		const { guess } = evening;
		await goto('/soiree', { replaceState: true });
		eveningState.apply((current) => submit(current, meId, { guess, rating }));
	}
</script>

{#if evening && wine && options}
	<EveningFrame title="Mes paris">
		<header><BrandTitle main="Mes paris" sub="fie-toi à ton nez" /></header>
		<div class="bottle"><MaskedBottle {wine} /></div>
		<div class="bets">
			{#if options.regions.length}
				<BetChoice label="La région" points={3} options={options.regions} value={evening.guess.region} onchange={(region) => bet({ region })} />
			{/if}
			{#if options.grapes.length}
				<BetChoice label="Le cépage" points={3} options={options.grapes} value={evening.guess.grape} onchange={(grape) => bet({ grape })} />
			{/if}
			{#if options.vintages.length}
				<div>
					<p class="label"><strong>Le millésime</strong> <span>2 points, 1 à un an près</span></p>
					<VintageWheel years={options.vintages} value={evening.guess.vintage} onchange={(vintage) => bet({ vintage })} />
				</div>
			{/if}
			<fieldset>
				<legend>Ta note</legend>
				{#each ratings as value (value)}
					<label>
						<input type="radio" name="rating" aria-label="{value} sur 5" checked={rating === value} onchange={() => blindNoteState.setRating(value)} />
						<span>{value}</span>
					</label>
				{/each}
			</fieldset>
		</div>
		<MainAction disabled={rating === null} hint={rating === null ? 'Donne une note de 1 à 5 pour valider' : 'Ils ne se changent plus ensuite'} onclick={placeBets}>
			Poser mes paris
		</MainAction>
	</EveningFrame>
{/if}

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 0 var(--gutter);
	}
	.bottle {
		position: absolute;
		top: 18px;
		right: 84px;
		height: 240px;
		rotate: 9deg;
		transform-origin: 50% 100%;
		mask-image: linear-gradient(#000 45%, transparent 76%);
		pointer-events: none;
	}
	.bets {
		position: relative;
		display: grid;
		gap: 28px;
		padding: 90px var(--gutter) 10px;
	}
	.bets > :global(*) {
		min-width: 0;
	}
	.label {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 4px 10px;
		margin-bottom: 12px;
		padding-top: 12px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
	}
	.label strong,
	legend {
		font: italic 800 24px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.label span {
		font: italic 400 18px/1 var(--font-accent);
		color: var(--grey-text);
	}
	fieldset {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		border: 0;
	}
	legend {
		width: 100%;
		margin-bottom: 12px;
		padding-top: 12px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
	}
	label {
		position: relative;
		display: grid;
		height: 92px;
		margin-inline: -3px;
		cursor: pointer;
	}
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		opacity: 0;
		cursor: pointer;
	}
	label span {
		position: relative;
		isolation: isolate;
		display: grid;
		place-items: center;
		font: 400 52px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	label span::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--grey-2);
		clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
		transition: background-color var(--motion-base);
	}
	input:checked + span::before {
		background: var(--color-wine);
	}
	/* La coche : la note choisie ne tient pas qu'à la couleur. */
	input:checked + span::after {
		content: '';
		position: absolute;
		top: 9px;
		left: 50%;
		width: 12px;
		height: 6px;
		margin-left: -5px;
		border: solid #fff;
		border-width: 0 0 2.5px 2.5px;
		rotate: -45deg;
	}
	input:focus-visible + span {
		outline: 3px solid #fff;
		outline-offset: -3px;
	}
</style>
