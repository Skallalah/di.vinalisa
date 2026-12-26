<script lang="ts" module>
	/** Noir ou blanc, selon ce qui se lit le mieux sur la couleur de l'arôme. */
	function readableOn(hex: string) {
		const [r, g, b] = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
		return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#000' : '#fff';
	}
</script>

<script lang="ts">
	import type { Aroma } from '#lib/domain/aromas.ts';

	/** Un arôme en grand. Bouton à bascule avec `ontoggle`, simple mot sinon. */
	let {
		aroma,
		isChosen,
		ontoggle
	}: { aroma: Aroma; isChosen: boolean; ontoggle?: (event: MouseEvent) => void } = $props();

	const color = $derived(isChosen ? readableOn(aroma.colorHex) : undefined);
</script>

{#if ontoggle}
	<button aria-pressed={isChosen} style:color style:--aroma={aroma.colorHex} onclick={ontoggle}>
		<span>{aroma.label}</span>
	</button>
{:else}
	<span class="word" style:color style:--aroma={aroma.colorHex}><span>{aroma.label}</span></span>
{/if}

<style>
	button,
	.word {
		position: relative;
		display: inline-block;
		min-height: 46px;
		padding: 0 13px 3px;
		font: 400 clamp(29px, 8.600vw, 35px) / 1.22 var(--font-display);
		letter-spacing: -0.03em;
		transition: color var(--motion-fast);
	}
	span {
		position: relative;
	}
	/* La couleur coule derrière le mot, inclinée comme les bandeaux de la charte. */
	button::before,
	.word::before {
		content: '';
		position: absolute;
		inset: 1px 0;
		border-radius: 9px;
		background: var(--aroma);
		box-shadow: 0 8px 20px -10px var(--aroma);
		transform: skewX(-9deg);
	}
	button::before {
		clip-path: inset(0 100% 0 0 round 9px);
		transition: clip-path var(--motion-base) var(--motion-ease-out);
	}
	button[aria-pressed='true']::before {
		clip-path: inset(-20px);
	}
</style>
