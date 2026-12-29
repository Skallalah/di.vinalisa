<script lang="ts">
	/**
	 * Les pastilles. Où l'on en est, partout de la même façon : une barre pour ici, des ronds pleins pour ce qui est passé, vides pour la suite.
	 * Avec `hrefOf` ou `onselect`, chaque rond mène à son étape ; sinon il se regarde seulement.
	 */
	let {
		count,
		current,
		nameOf,
		hrefOf,
		onselect,
		isVertical = false,
		isLarge = false
	}: {
		count: number;
		current: number;
		nameOf?: (index: number) => string;
		hrefOf?: (index: number) => string;
		onselect?: (index: number) => void;
		isVertical?: boolean;
		isLarge?: boolean;
	} = $props();
	const tag = $derived(hrefOf ? 'a' : onselect ? 'button' : 'span');
</script>

<div class={{ dots: true, vertical: isVertical, large: isLarge, still: tag === 'span' }} aria-hidden={tag === 'span' || undefined}>
	{#each { length: count }, index (index)}
		<svelte:element
			this={tag}
			{...tag === 'a' ? { href: hrefOf!(index) } : tag === 'button' ? { type: 'button', onclick: () => onselect!(index) } : {}}
			role={undefined}
			class={{ step: true, done: index < current, here: index === current }}
			aria-label={nameOf?.(index)}
			aria-current={tag !== 'span' && index === current ? 'step' : undefined}><i></i></svelte:element
		>
	{/each}
</div>

<style>
	.dots {
		--dot: 8px;
		--bar: 22px;
		--line: 1.5px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.large {
		--dot: 14px;
		--bar: 32px;
		--line: 2px;
	}
	.vertical {
		flex-direction: column;
	}
	.vertical .step {
		flex: none;
		width: 26px;
		min-height: 26px;
	}
	.step {
		display: grid;
		place-items: center;
		/* Quand ils sont nombreux, ils se serrent pour tenir sur la ligne. */
		flex: 0 1 18px;
		min-height: 30px;
		padding: 0;
	}
	.large .step {
		flex: 1;
		min-width: 44px;
		height: 46px;
	}
	/* Sans rien à toucher, les ronds se serrent, et davantage encore quand ils sont nombreux. */
	.still {
		gap: min(6px, 1.2vw);
	}
	.still .step {
		flex: none;
		min-height: 0;
	}
	i {
		width: var(--dot);
		height: var(--dot);
		border: var(--line) solid;
		border-radius: 999px;
		transition:
			width var(--motion-base) var(--motion-spring),
			height var(--motion-base) var(--motion-spring);
	}
	:is(.done, .here) i {
		background: currentColor;
	}
	.here i {
		width: var(--bar);
	}
	/* La barre garde le même écart avec ses voisins que les ronds entre eux. */
	.dots:not(.large, .vertical, .still) .here {
		flex: none;
		width: calc(var(--bar) + 10px);
	}
	.vertical .here i {
		width: var(--dot);
		height: var(--bar);
	}
</style>
