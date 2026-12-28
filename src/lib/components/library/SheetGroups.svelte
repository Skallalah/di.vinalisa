<script lang="ts" module>
	/** On retrouve la catégorie ouverte en revenant d'une fiche. */
	let lastGroup = 0;
</script>

<script lang="ts">
	import type { SheetGroup } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';
	import SheetList from '../SheetList.svelte';

	/** Deux catégories côte à côte, illustrées par la bouteille elle-même : son étiquette de près, ou la bouteille entière. */
	let { groups }: { groups: readonly SheetGroup[] } = $props();
	const id = $props.id();
	let index = $state(lastGroup);
	let row: HTMLElement;
	const links = $derived(groups[index].sheets.map(({ slug, title, lead, drawing }) => ({ href: `/ressources/${slug}`, title, lead, drawing })));

	function open(next: number) {
		index = lastGroup = next;
	}
	function move(event: KeyboardEvent) {
		const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		open((index + step + groups.length) % groups.length);
		row.querySelectorAll('button')[index].focus();
	}
</script>

<div class="row" role="tablist" tabindex="-1" aria-label="Définir un vin" bind:this={row} onkeydown={move}>
	{#each groups as { title, photo }, at (title)}
		<button
			type="button"
			role="tab"
			id="{id}-{at}"
			class={photo}
			aria-selected={index === at}
			aria-controls="{id}-panel"
			tabindex={index === at ? 0 : -1}
			onclick={() => open(at)}
		>
			<span><img src={link('/bottles/petit-sauvage.webp')} alt="" width="355" height="1400" /></span>
			<strong>{title}</strong>
		</button>
	{/each}
</div>
<div role="tabpanel" id="{id}-panel" aria-labelledby="{id}-{index}"><SheetList {links} /></div>

<style>
	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		padding: 0 var(--gutter) 18px;
	}
	button {
		display: grid;
		grid-template-rows: 152px 1fr;
		min-height: 226px;
		background: var(--color-linen);
		color: var(--color-ink);
		text-align: left;
		transition:
			background var(--motion-base),
			color var(--motion-base),
			scale var(--motion-fast);
	}
	button:active {
		scale: 0.98;
	}
	button[aria-selected='true'] {
		background: var(--color-wine);
		color: #fff;
	}
	span {
		position: relative;
		overflow: hidden;
	}
	img {
		position: absolute;
		left: 50%;
		translate: -50%;
		height: auto;
	}
	.label img {
		top: -246px;
		width: 124px;
	}
	.bottle img {
		top: 14px;
		width: 33px;
	}
	strong {
		padding: 14px 14px 16px;
		font: 400 23px/1.04 var(--font-display);
		letter-spacing: -0.025em;
	}
</style>
