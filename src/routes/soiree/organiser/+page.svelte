<script lang="ts">
	import { flip } from 'svelte/animate';
	import { goto } from '$app/navigation';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import EveningFrame from '#lib/components/evening/EveningFrame.svelte';
	import MainAction from '#lib/components/evening/MainAction.svelte';
	import WineForm from '#lib/components/evening/WineForm.svelte';
	import WinePicker from '#lib/components/evening/WinePicker.svelte';
	import { createCode, demoGuests } from '#lib/domain/demo-evening.ts';
	import { missingBets } from '#lib/domain/evening-options.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import { eveningPlanState } from '#lib/state/evening-plan.svelte.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';

	const plan = $derived(eveningPlanState.current);
	const names = new Intl.ListFormat('fr');
	let picker = $state<WinePicker>();
	let form = $state<WineForm>();
	const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

	const rows = $derived(
		plan.wines.map((wine) => ({ wine, missing: missingBets(wine), isMine: wine.id.startsWith('w-') }))
	);

	async function welcome() {
		const { name, date, wines } = plan;
		eveningState.start({
			role: 'host',
			name: name.trim() || 'Ma soirée',
			code: createCode(Math.random),
			host: 'Toi',
			// Midi : la date reste la bonne dans tous les fuseaux.
			startedAt: new Date(`${date || new Date().toLocaleDateString('sv')}T12:00:00`).toISOString(),
			wines,
			expected: demoGuests
		});
		await goto('/soiree', { replaceState: true });
		eveningPlanState.clear();
	}
</script>

<EveningFrame title="Organiser une soirée">
	<header><BrandTitle main="Organiser" sub="tu sers, ils devinent" /></header>
	<div class="fields">
		<label>
			<span>Nom de la soirée</span>
			<input type="text" maxlength="28" autocomplete="off" placeholder="Ma soirée" value={plan.name} oninput={(event) => eveningPlanState.set({ name: event.currentTarget.value })} />
		</label>
		<label>
			<span>Date</span>
			<input type="date" value={plan.date} onchange={(event) => eveningPlanState.set({ date: event.currentTarget.value })} />
		</label>
	</div>
	<h2>Les vins, dans l’ordre</h2>
	{#if rows.length}
		<ol>
			{#each rows as { wine, missing, isMine }, index (wine.id)}
				<li animate:flip={{ duration: isReduced ? 0 : 420 }}>
					<b>{index + 1}</b>
					<span class="bottle"><BottleStage {wine} /></span>
					<span class="what">
						<strong>{wine.title}</strong>
						<small>{describeWine(wine)}</small>
						{#if missing.length}<small class="missing">Sans pari sur : {names.format(missing)}</small>{/if}
						{#if isMine}<button class="edit underlined" onclick={() => form?.open(wine)}>Modifier</button>{/if}
					</span>
					<span class="tools">
						{#if index}
							<button class="up" aria-label="Servir {wine.title} plus tôt" onclick={() => eveningPlanState.moveUp(wine.id)}><Icon name="back" /></button>
						{/if}
						<button aria-label="Retirer {wine.title}" onclick={() => eveningPlanState.removeWine(wine.id)}><Icon name="close" /></button>
					</span>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="empty">Choisis des bouteilles de ta collection ou saisis celles que tu vas ouvrir. Tes invités ne verront que leur silhouette.</p>
	{/if}
	<button class="button quiet add" onclick={() => picker?.open()}><Icon name="plus" /> Ajouter un vin</button>
	{#if !eveningPlanState.isKept}
		<p class="empty" role="alert">Ce téléphone manque de place : cette préparation sera perdue si tu fermes l’app.</p>
	{/if}
	<MainAction disabled={!rows.length} hint={rows.length ? undefined : 'Ajoute au moins un vin'} onclick={welcome}>Accueillir les invités</MainAction>
</EveningFrame>
<WinePicker bind:this={picker} chosen={plan.wines} onpick={(wine) => eveningPlanState.putWine(wine)} oncreate={() => form?.open()} />
<WineForm bind:this={form} onsave={(wine) => eveningPlanState.putWine(wine)} />

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 0 var(--gutter);
	}
	.fields {
		display: grid;
		gap: 20px;
		padding: 30px var(--gutter) 0;
	}
	label span {
		font-size: 13px;
		font-weight: 600;
		color: var(--grey-text);
	}
	input {
		appearance: none;
		display: block;
		width: 100%;
		min-height: 50px;
		padding: 4px 0;
		border: 0;
		border-bottom: 1px solid rgb(255 255 255 / 0.26);
		border-radius: 0;
		outline: 0;
		background: none;
		color-scheme: dark;
		font: 400 32px/1.2 var(--font-display);
		letter-spacing: -0.02em;
		text-align: left;
	}
	input:focus {
		border-bottom: 3px solid #fff;
	}
	input::placeholder {
		color: #8d8986;
	}
	h2 {
		padding: 44px var(--gutter) 14px;
		font: italic 800 30px/1.02 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.empty {
		padding: 0 var(--gutter) 6px;
		font: italic 400 21px/1.3 var(--font-accent);
	}
	/* La liste des bouteilles de la Gazette : un numéro, la photo en grand, le nom, un filet. */
	ol {
		margin-inline: var(--gutter);
		border-bottom: 1px solid rgb(255 255 255 / 0.26);
	}
	li {
		display: grid;
		grid-template-columns: 34px 62px minmax(0, 1fr) 44px;
		align-items: center;
		gap: 10px;
		min-height: 224px;
		padding-block: 16px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
	}
	b {
		align-self: start;
		font: italic 800 48px/1 var(--font-ui);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.bottle {
		display: flex;
		justify-content: center;
		height: 190px;
	}
	.what {
		display: grid;
		justify-items: start;
		gap: 4px;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.what strong {
		font: 400 29px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	small {
		font-size: 14px;
		line-height: 1.25;
		color: var(--grey-text);
	}
	.missing {
		font-weight: 700;
		color: #fff;
	}
	.edit {
		padding-inline: 0;
		color: #fff;
	}
	.edit::after {
		inset-inline: 0;
		transform: skewX(-24deg);
	}
	.tools {
		display: grid;
		align-self: start;
	}
	.tools button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 48px;
	}
	.up {
		rotate: 90deg;
	}
	.add {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		margin: 20px var(--gutter) 0;
	}
</style>
