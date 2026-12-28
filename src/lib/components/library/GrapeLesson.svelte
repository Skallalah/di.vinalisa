<script lang="ts">
	import { normalizeGrape } from '#lib/domain/collection.ts';
	import { describeGrapeIn, type GrapeEntry } from '#lib/domain/grapes.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import AromaIcon from '../AromaIcon.svelte';
	import Icon from '../Icon.svelte';
	import NoData from '../NoData.svelte';
	import ColorShelves from '../ColorShelves.svelte';
	import GrapeMap from './GrapeMap.svelte';

	/** La fiche d'un cépage, dans l'ordre des infographies : la carte, les arômes du frais au chaud, le caractère. */
	let { grape }: { grape: GrapeEntry } = $props();

	const profile = $derived(grape.profile);
	let region = $state<RegionName>();
	const climates = $derived(profile?.climates ?? []);
	/** Une région choisie ne montre que les arômes de son climat. */
	const shown = $derived.by(() => {
		if (!region) return climates.map((climate) => ({ ...climate, name: climate.label }));
		const { climate } = describeGrapeIn(grape, region);
		return climate ? [{ ...climate, name: region }] : [];
	});
	const title = $derived(/^[AEIOUÉ]/.test(grape.name) ? `L’${grape.name}` : `Le ${grape.name}`);
	const wines = $derived(notebookState.wines.filter(({ grapes }) => grapes.some(({ name }) => normalizeGrape(name) === grape.name)));
	const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
</script>

<h2>Les régions</h2>
<GrapeMap {grape} {title} bind:selected={region} />

<h2>Les arômes</h2>
{#if shown.length}
	<div class={['climates', { scaled: !region }]}>
		{#each shown as { name, label, style, aromas } (name)}
			<section>
				<h3>{#if label === 'Climat chaud'}<Icon name="climate" size={24} />{/if}{region ? `${name}, ${lowerFirst(label)}` : name}</h3>
				{#if style}<p>{style}</p>{/if}
				<ul aria-label="Arômes, {region ? name : lowerFirst(name)}">
					{#each aromas as { id, label } (label)}<li><i><AromaIcon {id} /></i>{label}</li>{/each}
				</ul>
			</section>
		{/each}
	</div>
{:else}<NoData />{/if}

<h2>Les caractéristiques</h2>
{#if profile}
	<dl>
		{#each profile.traits as { label, value } (label)}
			<div>
				<dt>{label}</dt>
				<dd>
					<span class="visually-hidden">{value} sur 5</span>
					{#each { length: 5 }, index}<b class={{ on: index < value }}></b>{/each}
				</dd>
			</div>
		{/each}
	</dl>
{:else}<NoData />{/if}
<h2>Tes bouteilles</h2>
{#if wines.length}<div class="bottles"><ColorShelves {wines} /></div>{:else}<NoData text="Pas de bouteille" />{/if}

<style>
	/* Le bandeau rosé des fiches cépages. */
	h2 {
		margin: 14px calc(-1 * var(--gutter)) 4px;
		padding: 9px var(--gutter) 11px;
		background: #a87f7e;
		font: italic 800 23px/1 var(--font-ui);
		letter-spacing: -0.015em;
		color: #fff;
	}
	.climates {
		display: grid;
		gap: 30px;
	}
	/* Du plus frais au plus chaud : la flèche de l'infographie. */
	.scaled {
		position: relative;
		padding-left: 24px;
	}
	.scaled::before {
		content: '';
		position: absolute;
		inset: 8px auto 4px 2px;
		width: 3px;
		background: linear-gradient(#cfd6d8, #b66a63 70%, #b5a55a);
		border-radius: 2px;
	}
	h3 {
		display: flex;
		align-items: center;
		gap: 8px;
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	p {
		margin-top: 4px;
		font: italic 400 18px/1.25 var(--font-accent);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 18px 8px;
		margin-top: 16px;
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 8px;
		font-size: 14.5px;
		font-weight: 600;
		line-height: 1.2;
		text-align: center;
	}
	i {
		width: 62px;
		height: 62px;
	}
	dl {
		display: grid;
		gap: 14px;
		padding-block: 8px;
	}
	dl div {
		display: grid;
		grid-template-columns: 104px 1fr;
		align-items: center;
	}
	dt {
		font: 400 23px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	dd {
		display: flex;
		gap: 9px;
	}
	b {
		width: 21px;
		height: 21px;
		border: 2px solid #b5a55a;
		border-radius: 50%;
	}
	.on {
		background: #b5a55a;
	}
</style>
