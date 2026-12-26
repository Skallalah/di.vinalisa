<script lang="ts">
	import { regionNames } from '#lib/domain/regions.ts';
	import FranceMap from './FranceMap.svelte';

	/** Choisir une région sur la carte ou par son nom. La toucher de nouveau la retire. */
	let { value, onchange }: { value: string; onchange: (region: string) => void } = $props();

	const none = new Set<string>();
	const choose = (name: string) => onchange(name === value ? '' : name);
	let names: HTMLElement;

	$effect(() => {
		const chosen = names.querySelector<HTMLElement>(`[data-region="${value}"]`);
		if (chosen) names.scrollTo({ left: chosen.offsetLeft - (names.clientWidth - chosen.offsetWidth) / 2, behavior: 'smooth' });
	});
</script>

<div class="picker" role="group" aria-label="Région">
	<div class="map">
		<FranceMap selected={value ? [value] : []} tasted={none} isDark onselect={choose} />
		<p aria-hidden="true">{value || 'Touche une région'}</p>
	</div>
	<div class="names" bind:this={names}>
		{#each regionNames as name (name)}
			<button type="button" data-region={name} aria-pressed={name === value} onclick={() => choose(name)}>{name}</button>
		{/each}
	</div>
</div>

<style>
	.picker {
		min-width: 0;
		margin-inline: calc(-1 * var(--gutter));
		color: #fff;
		background:
			radial-gradient(70% 60% at 90% 8%, var(--color-terracotta), transparent),
			radial-gradient(60% 60% at 5% 95%, var(--color-brown), transparent), var(--color-wine);
		/* Les bandeaux inclinés de la charte. */
		clip-path: polygon(0 22px, 100% 0, 100% calc(100% - 22px), 0 100%);
		padding-block: 20px 30px;
	}
	.map {
		position: relative;
		height: 320px;
	}
	p {
		position: absolute;
		left: var(--gutter);
		bottom: 4px;
		font: 400 46px/0.95 var(--font-display);
		letter-spacing: -0.035em;
		pointer-events: none;
	}
	.names {
		position: relative;
		display: flex;
		overflow-x: auto;
		scrollbar-width: none;
		padding-inline: calc(var(--gutter) - 12px);
	}
	button {
		position: relative;
		flex: none;
		min-height: 48px;
		padding-inline: 12px;
		font-weight: 600;
		white-space: nowrap;
	}
	button::after {
		content: '';
		position: absolute;
		inset: auto 12px 8px;
		height: 3px;
		background: #fff;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	button[aria-pressed='true'] {
		font-weight: 800;
	}
	button[aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
	button:focus-visible {
		outline-color: #fff;
		outline-offset: -4px;
	}
</style>
