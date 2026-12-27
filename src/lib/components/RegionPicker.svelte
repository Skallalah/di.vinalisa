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
		<FranceMap selected={value ? [value] : []} tasted={none} onselect={choose} />
		<p aria-hidden="true">{value || 'Touche une région'}</p>
	</div>
	<div class="names" bind:this={names}>
		{#each regionNames as name (name)}
			<button class="underlined" type="button" data-region={name} aria-pressed={name === value} onclick={() => choose(name)}>{name}</button>
		{/each}
	</div>
</div>

<style>
	.picker {
		min-width: 0;
		margin-inline: calc(-1 * var(--gutter));
		padding-bottom: 6px;
		border-bottom: 1px solid var(--grey-3);
	}
	.map {
		position: relative;
		height: 320px;
	}
	/* Le nom choisi s'écrit comme un titre de page Région. */
	p {
		position: absolute;
		left: var(--gutter);
		bottom: 2px;
		font: italic 800 clamp(24px, 7vw, 32px) / 0.95 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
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
		flex: none;
		min-height: 48px;
		padding-inline: 12px;
		white-space: nowrap;
	}
	button::after {
		inset-inline: 12px;
		bottom: 8px;
	}
	button:focus-visible {
		outline-offset: -4px;
	}
</style>
