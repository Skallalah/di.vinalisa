<script lang="ts">
	import { meId, reveal, type Evening } from '#lib/domain/evening.ts';
	import { formatGrapes } from '#lib/domain/format.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BottleStage from '../BottleStage.svelte';
	import BrandTitle from '../BrandTitle.svelte';
	import EveningFrame from './EveningFrame.svelte';
	import MainAction from './MainAction.svelte';
	import MaskedBottle from './MaskedBottle.svelte';
	import TableRing from './TableRing.svelte';

	/** La table pendant une manche : la bouteille au milieu, masquée sauf pour l'hôte. */
	let { evening }: { evening: Evening } = $props();

	const wine = $derived(evening.wines[evening.round]);
	const answers = $derived(evening.answers[evening.round]);
	const done = $derived(new Set(Object.keys(answers)));
	const isHost = $derived(evening.role === 'host');
	const hasAnswered = $derived(done.has(meId));
	const missing = $derived(evening.participants.filter(({ id }) => !done.has(id)));
	const names = new Intl.ListFormat('fr');
	const progress = $derived(`${done.size} sur ${evening.participants.length} ont fini`);
	const waitingFor = $derived(
		missing.length ? `On attend ${names.format(missing.map(({ name }) => name.replace(' ', '\u00a0')))}` : 'Tout le monde a fini'
	);
	const position = $derived(`Vin ${evening.round + 1} sur ${evening.wines.length}`);
	const sub = $derived(isHost ? wine.title : hasAnswered ? 'tes paris sont posés' : 'servi à l’aveugle');
</script>

<EveningFrame title={position}>
	<header>
		<BrandTitle main={position} {sub} />
		{#if isHost}<p>{[wine.region, formatGrapes(wine.grapes), wine.vintage].filter(Boolean).join(', ')}</p>{/if}
	</header>
	<div class="ring">
		<!-- Le numéro du vin en très grand, comme au dos d’une page : le titre le dit déjà. -->
		<span class="round" aria-hidden="true">{evening.round + 1}</span>
		<TableRing participants={evening.participants} {done}>
			<div class="bottle">{#if isHost}<BottleStage {wine} />{:else}<MaskedBottle {wine} />{/if}</div>
		</TableRing>
	</div>
	{#if isHost}
		<MainAction hint={missing.length ? progress : waitingFor} isQuiet={missing.length > 0} onclick={() => eveningState.apply(reveal)}>
			{missing.length ? 'Révéler sans attendre' : 'Révéler la bouteille'}
		</MainAction>
	{:else if hasAnswered}
		<p class="waiting" aria-live="polite">{missing.length ? waitingFor : `${evening.host} va révéler la bouteille`}</p>
	{:else}
		<MainAction hint={progress} href="/soiree/robe">Déguster à l’aveugle</MainAction>
	{/if}
</EveningFrame>

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 0 var(--gutter);
	}
	header p {
		margin-top: 10px;
		padding-top: 10px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
		font-weight: 600;
	}
	.ring {
		position: relative;
		display: grid;
		flex: 1;
		align-items: center;
		isolation: isolate;
		padding: 10px var(--gutter) 0;
	}
	.round {
		position: absolute;
		top: 0;
		right: 4px;
		z-index: -1;
		color: var(--grey-2);
		font: italic 800 min(44svh, 340px) / 0.8 var(--font-ui);
		letter-spacing: -0.08em;
		pointer-events: none;
	}
	.bottle {
		height: min(33svh, 270px);
	}
	.waiting {
		padding: 20px var(--gutter) 56px;
		font: italic 400 27px/1.15 var(--font-accent);
		text-align: center;
		text-wrap: balance;
	}
</style>
