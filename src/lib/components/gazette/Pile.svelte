<script lang="ts" generics="Item">
	import type { Snippet } from 'svelte';
	import Icon from '../Icon.svelte';

	/** Une pile de couvertures posée sur la table. On la touche : elle s'étale, et chaque couverture s'ouvre. */
	let {
		title,
		items,
		keyOf,
		isOpen = $bindable(false),
		cover
	}: { title: string; items: readonly Item[]; keyOf: (item: Item) => number; isOpen?: boolean; cover: Snippet<[Item]> } = $props();
	const id = $props.id();
	let row: HTMLElement;
	function toggle() {
		isOpen = !isOpen;
		if (!isOpen) row.scrollTo({ left: 0 });
	}
</script>

<section class={{ open: isOpen }}>
	<h2><button aria-expanded={isOpen} aria-controls={id} onclick={toggle}><span>{title}<small>{items.length}</small></span><Icon name="down" size={26} /></button></h2>
	<div class="table">
		<ul {id} aria-label={title} bind:this={row} inert={!isOpen}>
			{#each items as item, index (keyOf(item))}<li style:--place={index} style:z-index={items.length - index}>{@render cover(item)}</li>{/each}
		</ul>
		<!-- La pile entière se touche ; au clavier et au lecteur d'écran, le titre fait déjà ce travail. -->
		{#if !isOpen}<button class="whole" tabindex="-1" aria-hidden="true" onclick={toggle}></button>{/if}
	</div>
</section>

<style>
	section {
		--cover: min(58vw, 260px);
	}
	h2 button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 52px;
		padding-inline: var(--gutter);
		font: 400 clamp(27px, 7.800vw, 34px)/1 var(--font-display);
		letter-spacing: -0.03em;
		text-align: left;
	}
	small {
		margin-left: 10px;
		font: 400 0.62em/1 var(--font-display);
		font-variant-numeric: lining-nums;
		color: #a6a6a6;
	}
	h2 :global(svg) {
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	.open h2 :global(svg) {
		rotate: 180deg;
	}
	.table {
		position: relative;
	}
	ul {
		display: flex;
		padding: 20px var(--gutter) 34px;
		overflow: hidden;
		scroll-padding-inline: var(--gutter);
		scrollbar-width: none;
	}
	.open ul {
		overflow-x: auto;
		scroll-snap-type: x mandatory;
	}
	/* Fermée, chaque couverture dépasse un peu de la précédente, de travers comme sur une vraie pile. */
	li {
		position: relative;
		flex: 0 0 var(--cover);
		margin-right: calc(34px - var(--cover));
		translate: calc((100vw - var(--cover)) / 2 - var(--gutter) - 24px) calc(var(--place) * 5px);
		rotate: calc((var(--place) - 0.5) * 5deg);
		scroll-snap-align: start;
		transition:
			margin var(--motion-slow) var(--motion-ease-out),
			translate var(--motion-slow) var(--motion-ease-out),
			rotate var(--motion-slow) var(--motion-ease-out);
	}
	.open li {
		margin-right: 18px;
		translate: 0 0;
		rotate: 0deg;
	}
	.whole {
		position: absolute;
		inset: 0;
		width: 100%;
	}
	@media (min-width: 480px) {
		li {
			translate: 80px calc(var(--place) * 5px);
		}
	}
</style>
