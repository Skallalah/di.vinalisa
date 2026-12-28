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
	import { link } from '#lib/paths.ts';

	const ratings: readonly Scale[] = [1, 2, 3, 4, 5];
	const evening = $derived(blindNoteState.current && eveningState.current);
	const wine = $derived(evening?.wines[evening.round]);
	const options = $derived(evening && wine && guessOptions(wine, evening.id));
	const rating = $derived(blindNoteState.current?.rating ?? null);
	const bet = (patch: Partial<Guess>) => eveningState.apply((current) => setGuess(current, patch));

	async function placeBets() {
		if (!evening || rating === null) return;
		const { guess } = evening;
		await goto(link('/soiree'), { replaceState: true });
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
		--halo: none;
		position: absolute;
		top: 40px;
		right: 70px;
		height: 210px;
		rotate: 9deg;
		transform-origin: 50% 100%;
		mask-image: linear-gradient(#000 25%, transparent 56%);
		pointer-events: none;
	}
	.bets {
		--wheel-rule: rgb(101 27 27 / 0.35);
		--wheel-ground: var(--accent);
		--wheel-ink: var(--on-accent);
		position: relative;
		display: grid;
		gap: 24px;
		padding: 62px var(--gutter) 10px;
	}
	.bets > :global(*) {
		min-width: 0;
	}
	.label {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 8px;
	}
	.label strong,
	legend {
		font: 400 25px/1 var(--font-display);
	}
	.label span {
		font: italic 400 17px/1 var(--font-accent);
	}
	fieldset {
		display: flex;
		justify-content: space-between;
		border: 0;
	}
	legend {
		margin-bottom: 4px;
	}
	label {
		position: relative;
		display: grid;
		place-items: center;
		width: 58px;
		height: 66px;
		cursor: pointer;
	}
	input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	label span {
		font: 400 42px/1 var(--font-display);
		font-variant-numeric: lining-nums;
		opacity: 0.7;
		transition:
			scale var(--motion-base) var(--motion-spring),
			opacity var(--motion-fast);
	}
	input:checked + span {
		color: var(--mark);
		opacity: 1;
		scale: 1.6;
	}
	input:focus-visible + span {
		outline: 3px solid var(--color-terracotta);
	}
</style>
