<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { computeBadges, type Badge } from '#lib/domain/badges.ts';
	import { formatDay } from '#lib/domain/format.ts';
	import { noteToWine } from '#lib/domain/notebook.ts';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const sessionCount = 3;
	const icons: Record<Badge['id'], IconName> = { regions: 'regions', vintages: 'collection' };

	const wines = $derived(notebookState.wines);
	const badges = $derived(computeBadges(wines));
	const count = (type: string) => wines.filter((wine) => wine.type === type).length;
	const figures = $derived([
		['Dégustations', sessionCount + notebookState.notes.length],
		['Bouteilles', wines.length],
		['Régions', new Set(wines.map((wine) => wine.region).filter(Boolean)).size],
		['Rouges', count('red')],
		['Blancs', count('white')],
		['Bulles', count('sparkling')]
	]);
</script>

<svelte:head><title>Mon compte | Di.Vinalisa</title></svelte:head>

<header>
	<LivingGradient palette={['#8B6858', '#B66A63', '#5E3B33', '#C09A86', '#651B1B']} />
	<div class="title">
		<a href="/actus" aria-label="Retour aux actus"><Icon name="back" /></a>
		<BrandTitle main="Mon compte" sub="mon carnet de dégustation" />
	</div>
	<dl>
		{#each figures as [label, value] (label)}
			<div><dd>{value}</dd><dt>{label}</dt></div>
		{/each}
	</dl>
</header>

<section aria-labelledby="badges">
	<h2 id="badges">Badges</h2>
	<ul>
		{#each badges as badge (badge.id)}
			<li class={{ earned: badge.isEarned }}>
				<span class="medal"><Icon name={icons[badge.id]} size={38} /></span>
				<div>
					<h3>{badge.title}</h3>
					<p>{badge.description}</p>
					<p class="state">{badge.isEarned ? 'Obtenu' : `${badge.count} sur ${badge.goal}`}</p>
				</div>
			</li>
		{/each}
	</ul>
</section>

<section aria-labelledby="notes">
	<h2 id="notes">Mes fiches</h2>
	{#each notebookState.notes as note (note.id)}
		<a class="note" href="/collection/{note.id}">
			<i style:background={computeRobeAppearance(note.robe).colorHex}></i>
			<strong>{noteToWine(note).title}</strong>
			<span>{note.rating} sur 5, {formatDay(note.startedAt)}</span>
		</a>
	{:else}
		<p>Ta première fiche s’écrira ici.</p>
		<a class="start" href="/deguster">Noter un vin</a>
	{/each}
</section>

<style>
	header {
		position: relative;
		color: #fff;
		text-shadow: 0 1px 14px rgb(60 25 15 / 0.35);
	}
	.title {
		position: relative;
		padding: calc(84px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	.title a {
		position: absolute;
		top: calc(16px + env(safe-area-inset-top));
		left: 14px;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: rgb(0 0 0 / 0.32);
	}
	dl {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 24px 8px;
		padding: 34px var(--gutter) 44px;
	}
	dd {
		font: 400 62px/0.85 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	dt {
		margin-top: 8px;
		font-size: 14px;
		font-weight: 700;
	}
	dl > div {
		display: flex;
		flex-direction: column;
	}
	section {
		padding: 38px var(--gutter) 8px;
	}
	section:last-child {
		padding-bottom: 60px;
	}
	h2 {
		margin-bottom: 16px;
		font-size: 38px;
		letter-spacing: -0.025em;
	}
	ul {
		display: grid;
		gap: 22px;
	}
	li {
		display: grid;
		grid-template-columns: 92px 1fr;
		align-items: center;
		gap: 18px;
	}
	.medal {
		display: grid;
		place-items: center;
		width: 92px;
		height: 92px;
		border-radius: 50%;
		color: var(--color-brown);
		border: 1.5px dashed var(--color-brown);
	}
	.earned .medal {
		color: #fff;
		border: 0;
		background:
			radial-gradient(45% 40% at 32% 24%, rgb(255 255 255 / 0.55), transparent),
			radial-gradient(80% 80% at 80% 90%, #2f070b, transparent),
			radial-gradient(70% 70% at 20% 20%, var(--color-terracotta), transparent), var(--color-wine);
		box-shadow: 0 10px 22px -8px rgb(101 27 27 / 0.7);
	}
	h3 {
		font-size: 25px;
	}
	li p {
		line-height: 1.35;
	}
	.state {
		margin-top: 2px;
		font-weight: 800;
		color: var(--color-wine);
	}
	.note {
		display: grid;
		grid-template-columns: 46px 1fr;
		column-gap: 14px;
		align-items: center;
		padding-block: 10px;
	}
	.note i {
		grid-row: span 2;
		width: 46px;
		height: 46px;
		border-radius: 50%;
	}
	.note strong {
		font: 400 24px/1.1 var(--font-display);
	}
	.note span {
		font-size: 14px;
	}
	.start {
		display: inline-block;
		margin-top: 16px;
		padding: 14px 24px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
	}
</style>
