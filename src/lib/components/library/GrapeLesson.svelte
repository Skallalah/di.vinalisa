<script lang="ts">
	import { normalizeGrape } from '#lib/domain/collection.ts';
	import { grapeProfiles } from '#lib/domain/library.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import FranceMap from '../FranceMap.svelte';
	import WineShelf from '../guide/WineShelf.svelte';
	import Steps from './Steps.svelte';

	/** Le portrait d'un cépage : son caractère, ses arômes selon le climat, ses terres, mes bouteilles. */
	let { grape }: { grape: string } = $props();

	const profile = $derived(grapeProfiles[grape]);
	let climate = $state(1);
	/** La place du climat le plus riche : la page ne saute pas d'un climat à l'autre. */
	const rows = $derived(Math.ceil(Math.max(...profile.climates.map(({ aromas }) => aromas.length)) / 3));
	const wines = $derived(notebookState.wines.filter(({ grapes }) => grapes.some(({ name }) => normalizeGrape(name) === grape)));
</script>

<h2>Son caractère</h2>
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
<h2>Selon le climat</h2>
<Steps label="Climat" options={profile.climates.map(({ label }) => label.replace('Climat ', '').replace(/^./, (letter) => letter.toUpperCase()))} value={climate} onchange={(next) => (climate = next)} />
{#key climate}
	<ul class="aromas" style:--rows={rows} aria-label="Arômes, {profile.climates[climate].label.toLowerCase()}">
		{#each profile.climates[climate].aromas as { label, image }, index (label)}
			<li style:--delay="{index * 55}ms"><img src={image} alt="" width="200" height="200" />{label}</li>
		{/each}
	</ul>
{/key}
<h2>Ses terres</h2>
<div class="map"><FranceMap selected={[]} tasted={new Set(profile.regions)} isDark={false} /></div>
<ul class="regions" aria-label="Régions citées">
	{#each profile.regions as region (region)}<li><a href="/regions/{regionSlug(region)}">{region}</a></li>{/each}
</ul>
{#if wines.length}
	<h2>Tes bouteilles</h2>
	<WineShelf {wines} label="Mes bouteilles de {grape}" />
{/if}

<style>
	h2 {
		margin-top: 26px;
		font-size: clamp(42px, 12.500vw, 60px);
		line-height: 0.95;
		letter-spacing: -0.045em;
	}
	dl {
		display: grid;
		gap: 6px;
	}
	dl div {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	dt {
		font: 400 30px/1.2 var(--font-display);
		letter-spacing: -0.025em;
	}
	dd {
		display: flex;
		gap: 7px;
	}
	i {
		width: 20px;
		height: 20px;
		border: 2px solid var(--color-wine);
		border-radius: 50%;
	}
	i.on {
		background: var(--color-wine);
	}
	.aromas {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		align-content: start;
		gap: 18px 8px;
		min-height: calc(var(--rows) * 150px);
		font-weight: 600;
		line-height: 1.2;
		text-align: center;
	}
	.aromas li {
		animation: pop var(--motion-slow) var(--delay) var(--motion-spring) backwards;
	}
	.aromas img {
		display: block;
		width: 92px;
		height: 92px;
		margin: 0 auto 6px;
		object-fit: contain;
	}
	.map {
		position: relative;
		height: 340px;
		margin-inline: calc(-1 * var(--gutter));
	}
	.regions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 20px;
		font: 400 28px/1 var(--font-display);
		letter-spacing: -0.03em;
	}
	.regions a {
		display: grid;
		place-items: center;
		min-height: 46px;
		text-decoration: underline 2px;
		text-underline-offset: 5px;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(26px) scale(0.5);
		}
	}
</style>
