<script lang="ts">
	import { normalizeGrape } from '#lib/domain/collection.ts';
	import { regionsGrowing, type GrapeEntry } from '#lib/domain/grapes.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import NoData from '../NoData.svelte';
	import WineShelf from '../guide/WineShelf.svelte';
	import Steps from './Steps.svelte';
	import { link } from '#lib/paths.ts';

	/** Le portrait d'un cépage. Les titres sont les mêmes pour tous ; ce qui manque est signalé. */
	let { grape }: { grape: GrapeEntry } = $props();

	const profile = $derived(grape.profile);
	let climate = $state(0);
	/** La place du climat le plus riche : la page ne saute pas d'un climat à l'autre. */
	const rows = $derived(profile ? Math.ceil(Math.max(...profile.climates.map(({ aromas }) => aromas.length)) / 3) : 0);
	const wines = $derived(notebookState.wines.filter(({ grapes }) => grapes.some(({ name }) => normalizeGrape(name) === grape.name)));
	const growing = $derived.by(() => {
		const found = regionsGrowing(grape.name);
		const others = (profile?.regions ?? []).filter((name) => !found.some(({ region }) => region === name));
		return [...found, ...others.map((region) => ({ region, percent: undefined }))];
	});
</script>

<h2>Son caractère</h2>
{#if profile}
	<dl>
		{#each profile.traits as { label, value } (label)}
			<div>
				<dt>{label}</dt>
				<dd>
					<span class="visually-hidden">{value} sur 5</span>
					{#each { length: 5 }, index}<i class={{ on: index < value }}></i>{/each}
				</dd>
			</div>
		{/each}
	</dl>
{:else}<NoData />{/if}
<h2>Ses arômes</h2>
{#if profile}
	<Steps label="Climat" options={profile.climates.map(({ label }) => label.replace('Climat ', '').replace(/^./, (letter) => letter.toUpperCase()))} value={climate} onchange={(next) => (climate = next)} />
	{#key climate}
		<div class="climate">
			<ul class="aromas" style:--rows={rows} aria-label="Arômes, {profile.climates[climate].label.toLowerCase()}">
				{#each profile.climates[climate].aromas as { label, image }, index (label)}
					<li style:--delay="{index * 55}ms"><img src={link(image)} alt="" width="200" height="200" />{label}</li>
				{/each}
			</ul>
			{#if profile.climates[climate].style}<p>{profile.climates[climate].style}</p>{/if}
		</div>
	{/key}
{:else}<NoData />{/if}
<h2>Ses sols</h2>
{#if profile}<ul class="lines">{#each profile.soils as soil (soil)}<li>{soil}</li>{/each}</ul>{:else}<NoData />{/if}
<h2>Ses régions</h2>
{#if growing.length}
	<ul class="lines" aria-label="Régions">
		{#each growing as { region, percent } (region)}
			<li><a href={link(`/regions/${regionSlug(region)}`)}>{region}{#if percent}<b>{percent} %</b>{/if}</a></li>
		{/each}
	</ul>
{:else}<NoData />{/if}
{#if wines.length}
	<h2>Tes bouteilles</h2>
	<WineShelf {wines} label="Mes bouteilles de {grape.name}" />
{/if}

<style>
	h2 {
		margin-top: 18px;
		font-size: 31px;
		letter-spacing: -0.03em;
	}
	h2:first-child {
		margin-top: 0;
	}
	dl div {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 42px;
	}
	dt {
		font: 400 22px/1.2 var(--font-display);
	}
	dd {
		display: flex;
		gap: 7px;
	}
	i {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--rule);
	}
	i.on {
		background: var(--accent);
	}
	.climate p {
		margin-top: 12px;
		text-align: center;
		color: var(--text-soft);
	}
	.aromas {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		align-content: start;
		gap: 16px 8px;
		min-height: calc(var(--rows) * 128px);
		font-size: 15px;
		font-weight: 600;
		line-height: 1.2;
		text-align: center;
	}
	.aromas li {
		animation: pop var(--motion-slow) var(--delay) var(--motion-spring) backwards;
	}
	.aromas img {
		display: block;
		width: 72px;
		height: 72px;
		margin: 0 auto 6px;
		object-fit: contain;
	}
	.lines li {
		display: grid;
		align-items: center;
		min-height: 48px;
		border-bottom: 1px solid var(--rule);
		font: 400 21px/1.2 var(--font-display);
	}
	.lines a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 48px;
	}
	b {
		font: 700 16px/1 var(--font-ui);
		color: var(--text-soft);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(20px) scale(0.6);
		}
	}
</style>
