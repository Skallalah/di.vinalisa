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
	import { universes } from '#lib/design/universes.ts';
	import { createCode, demoGuests } from '#lib/domain/demo-evening.ts';
	import { missingBets } from '#lib/domain/evening-options.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import { eveningPlanState } from '#lib/state/evening-plan.svelte.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import { link } from '#lib/paths.ts';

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
		await goto(link('/soiree'), { replaceState: true });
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
				<li animate:flip={{ duration: isReduced ? 0 : 420 }} style:--ground={universes.taste.palette[index % 2 ? 4 : 0]} style:--glow={universes.taste.palette[1]}>
					<b>{index + 1}</b>
					<span class="bottle"><BottleStage {wine} /></span>
					<span class="what">
						<strong>{wine.title}</strong>
						<small>{describeWine(wine)}</small>
						{#if missing.length}<small class="missing">Sans pari sur : {names.format(missing)}</small>{/if}
						{#if isMine}<button class="edit" onclick={() => form?.open(wine)}>Modifier</button>{/if}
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
	<button class="add" onclick={() => picker?.open()}><Icon name="plus" /> Ajouter un vin</button>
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
		gap: 18px;
		padding: 30px var(--gutter) 0;
	}
	label span {
		font-size: 14px;
		font-weight: 700;
	}
	input {
		appearance: none;
		display: block;
		width: 100%;
		min-height: 50px;
		padding: 4px 0;
		border: 0;
		border-bottom: 2px solid rgb(101 27 27 / 0.45);
		border-radius: 0;
		outline: 0;
		background: none;
		font: 400 30px/1.2 var(--font-display);
		letter-spacing: -0.02em;
		text-align: left;
	}
	input:focus {
		border-color: var(--accent);
	}
	input::placeholder {
		color: #8d6f66;
	}
	h2 {
		color: var(--title);
		padding: 38px var(--gutter) 12px;
		font-size: 38px;
		letter-spacing: -0.03em;
	}
	.empty {
		padding: 0 var(--gutter) 6px;
	}
	/* Des bandeaux qui s'emboîtent, un par service. */
	li {
		position: relative;
		display: grid;
		grid-template-columns: 34px 62px 1fr 44px;
		align-items: center;
		gap: 10px;
		min-height: 176px;
		margin-top: -18px;
		padding: 24px 12px 24px var(--gutter);
		background: radial-gradient(70% 90% at 88% 20%, var(--glow), transparent), var(--ground);
		color: #fff;
		clip-path: polygon(0 20px, 100% 0, 100% calc(100% - 20px), 0 100%);
	}
	li:first-child {
		margin-top: 0;
	}
	b {
		font: 400 50px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.bottle {
		display: block;
		height: 128px;
		justify-self: center;
	}
	.what {
		display: grid;
		justify-items: start;
		gap: 3px;
		min-width: 0;
	}
	.what strong {
		font: 400 27px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	small {
		font-size: 14px;
		line-height: 1.25;
	}
	.missing {
		font-weight: 700;
	}
	.edit {
		min-height: 44px;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.tools {
		display: grid;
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
		min-height: 56px;
		margin: 20px var(--gutter) 0;
		border: 2px dashed rgb(101 27 27 / 0.5);
		border-radius: 28px;
		color: var(--accent);
		font-weight: 700;
	}
</style>
