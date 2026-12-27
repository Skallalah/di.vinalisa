<script lang="ts">
	import { wineShop } from '#lib/domain/gazette.ts';
	import { link } from '#lib/paths.ts';
</script>

<img src={link(wineShop.photo)} alt="Les rayons de la cave Julhès Saint-Martin" width="1009" height="442" />
<h2>L’adresse</h2>
<p>{wineShop.address}</p>
<h2>Les horaires</h2>
<dl>
	{#each wineShop.hours as { days, slots } (days)}
		<div><dt>{days}</dt><dd>{#each slots as slot (slot)}<span>{slot}</span>{/each}</dd></div>
	{/each}
</dl>

<style>
	img {
		width: calc(100% + 2 * var(--gutter));
		max-width: none;
		height: 250px;
		margin-inline: calc(-1 * var(--gutter));
		object-fit: cover;
		clip-path: polygon(0 18px, 100% 0, 100% calc(100% - 18px), 0 100%);
	}
	h2 {
		margin-top: 10px;
		font-size: 31px;
		letter-spacing: -0.03em;
	}
	p {
		font-size: 18px;
	}
	div {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding-block: 12px;
		border-bottom: 1px solid currentColor;
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	dt {
		font-weight: 700;
	}
	dd span {
		display: block;
		font-variant-numeric: tabular-nums;
	}
</style>
