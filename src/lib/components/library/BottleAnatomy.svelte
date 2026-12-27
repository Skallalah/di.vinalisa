<script lang="ts">
	import { bottleParts, bottleShapes, bottleSizes } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from '../Drawing.svelte';
	import InfographicCard from './InfographicCard.svelte';
	import RegionMiniMap from './RegionMiniMap.svelte';

	/** Les trois infographies « La bouteille » : ses parties, ses formes, ses tailles. */
	const amount = new Intl.NumberFormat('fr-FR');
	/** Une bouteille huit fois plus grande est deux fois plus haute. */
	const heightOf = (liters: number) => Math.cbrt(liters / bottleSizes[bottleSizes.length - 1].liters) * 210;
</script>

<InfographicCard title="Ses parties">
	<div class="anatomy">
		<img src={link('/bottles/anatomie.webp')} alt="Une bouteille de vin à l’étiquette vierge" width="275" height="1100" />
		<ul>
			{#each bottleParts as { name, height }, index (name)}<li class={{ right: index % 2 }} style:top="{height * 100}%">{name}</li>{/each}
		</ul>
	</div>
</InfographicCard>

<InfographicCard title="Ses formes" sub="par région">
	<ul class="shapes">
		{#each bottleShapes as { region, name, drawing } (region)}
			<li>
				<Drawing name={drawing} size={118} />
				<span><strong>{name}</strong><RegionMiniMap {region} size={82} /></span>
			</li>
		{/each}
	</ul>
</InfographicCard>

<InfographicCard title="Ses tailles" sub="du Piccolo au Nabuchodonosor">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex : une rangée qui défile se parcourt aussi au clavier. -->
	<ol tabindex="0" aria-label="Les tailles, de la plus petite à la plus grande">
		{#each bottleSizes as { name, liters } (name)}
			<li><b>{amount.format(liters)} L</b><i style:height="{heightOf(liters)}px" style:--shape="url({link('/bottles/anatomie.webp')})"></i><span>{name}</span></li>
		{/each}
	</ol>
</InfographicCard>

<style>
	.anatomy {
		position: relative;
		width: fit-content;
		margin: 26px auto 4px;
	}
	img {
		width: auto;
		height: 460px;
	}
	.anatomy li {
		position: absolute;
		right: calc(100% - 22px);
		display: flex;
		align-items: center;
		gap: 10px;
		font: italic 400 21px/1 var(--font-accent);
		white-space: nowrap;
		translate: 0 -50%;
	}
	/* Le trait touche le verre : plus long au col, plus court au fût. */
	.anatomy li::after {
		content: '';
		width: 52px;
		height: 1.500px;
		background: currentColor;
	}
	.anatomy li:nth-child(1)::after,
	.anatomy li:nth-child(2)::after {
		width: 66px;
	}
	.anatomy li:nth-child(5)::after {
		width: 40px;
	}
	.anatomy li:nth-child(1) {
		right: calc(100% - 38px);
	}
	.anatomy li:nth-child(5) {
		right: calc(100% - 8px);
	}
	.anatomy .right {
		right: auto;
		left: calc(100% - 38px);
		flex-direction: row-reverse;
	}
	.anatomy .right:nth-child(4) {
		left: calc(100% - 4px);
	}
	.anatomy .right:nth-child(4)::after {
		width: 32px;
	}
	.shapes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 26px 4px;
		margin-top: 24px;
	}
	.shapes li {
		display: flex;
		align-items: center;
	}
	.shapes li > :global(i) {
		width: 46px;
	}
	.shapes span {
		display: grid;
		justify-items: center;
		gap: 6px;
		flex: 1;
	}
	.shapes strong {
		font: italic 800 17px/1 var(--font-ui);
		letter-spacing: -0.02em;
		text-transform: uppercase;
		color: var(--color-wine);
	}
	ol {
		display: flex;
		align-items: flex-end;
		gap: 18px;
		margin: 20px -14px 0;
		padding: 0 22px 4px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	ol li {
		flex: none;
		display: grid;
		justify-items: center;
		gap: 9px;
	}
	ol i {
		aspect-ratio: 0.25;
		background: #000;
		mask: var(--shape) center / 100% 100% no-repeat;
	}
	b {
		font-weight: 800;
	}
	ol span {
		font: 400 18px/1 var(--font-display);
	}
</style>
