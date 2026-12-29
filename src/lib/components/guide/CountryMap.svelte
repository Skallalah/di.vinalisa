<script lang="ts">
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';
	import { regionLabels } from '#lib/map/region-labels.ts';
	import { link } from '#lib/paths.ts';

	/**
	 * Toute la France, toujours entière. Toucher une région, ou son nom, ouvre sa page.
	 * Sans `onopen`, la carte se regarde seulement : ni lien, ni bouton.
	 * Avec `focus`, elle ne montre qu'une région : son nom ressort, les autres s'effacent.
	 * Avec `isChoice`, la carte sert à choisir : les noms deviennent des boutons, et `tasted` porte la région choisie.
	 */
	let {
		tasted = new Set(),
		focus,
		onopen,
		isChoice = false
	}: { tasted?: ReadonlySet<string>; focus?: RegionName; onopen?: (name: RegionName) => void; isChoice?: boolean } = $props();

	const isStill = $derived(!onopen);
	const view = { left: 32, top: 0, width: 512, height: 524 };
	let pressed = $state('');
</script>

<svelte:element
	this={isChoice || isStill ? 'div' : 'nav'}
	class={['map', { focused: focus }]}
	role={isStill ? 'img' : isChoice ? 'group' : undefined}
	aria-label={focus ? `${focus} sur la carte de France` : isStill ? `Les régions viticoles : ${regionLabels.map(({ name }) => name).join(', ')}` : isChoice ? 'Région' : 'Carte des régions'}
	style:aspect-ratio="{view.width} / {view.height}"
>
	<svg viewBox="{view.left} {view.top} {view.width} {view.height}" aria-hidden="true">
		<path class="land" d={landPath} />
		{#each regionShapes as { name, path } (name)}
			<path class={['region', { tasted: tasted.has(name) || focus === name, pressed: pressed === name }]} d={path} />
		{/each}
		<!-- Une bordure invisible agrandit les petites régions sous le doigt. -->
		{#each onopen ? regionShapes : [] as { name, path } (name)}
			<path
				class="touch"
				role="presentation"
				data-region={name}
				d={path}
				onpointerdown={() => (pressed = name)}
				onpointerleave={() => (pressed = '')}
				onclick={() => onopen?.(name)}
			/>
		{/each}
	</svg>
	{#each regionLabels as { name, x, y, align } (name)}
		<svelte:element
			this={isStill ? 'span' : isChoice ? 'button' : 'a'}
			{...isStill ? {} : isChoice ? { type: 'button', 'aria-pressed': tasted.has(name), onclick: () => onopen?.(name) } : { href: link(`/regions/${regionSlug(name)}`) }}
			role={undefined}
			class={['name', align, { tasted: tasted.has(name) || focus === name }]}
			style:left="{((x - view.left) / view.width) * 100}%"
			style:top="{((y - view.top) / view.height) * 100}%"
			onpointerdown={() => (pressed = isStill ? '' : name)}
			onpointerleave={() => (pressed = '')}
		>
			{name}{#if !isChoice && !isStill && tasted.has(name)}<span class="visually-hidden">, déjà goûtée</span>{/if}
		</svelte:element>
	{/each}
</svelte:element>

<style>
	.map {
		position: relative;
		width: 100%;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	svg {
		filter: drop-shadow(0 18px 22px rgb(70 30 10 / 0.16));
	}
	.land {
		fill: rgb(255 255 255 / 0.72);
		stroke: rgb(60 25 15 / 0.55);
		stroke-width: 1.1;
		stroke-linejoin: round;
	}
	.region {
		fill: rgb(139 104 88 / 0.3);
		fill-rule: evenodd;
		transition: fill var(--motion-fast);
	}
	.region.tasted {
		fill: var(--color-wine);
	}
	.region.pressed {
		fill: #000;
	}
	.touch {
		fill: transparent;
		stroke: transparent;
		stroke-width: 20;
		pointer-events: all;
		cursor: pointer;
	}
	.name {
		position: absolute;
		display: grid;
		place-items: center;
		min-height: 44px;
		padding-inline: 4px;
		font: italic 500 13.500px/1 var(--font-display);
		letter-spacing: 0.01em;
		text-transform: uppercase;
		white-space: nowrap;
		color: #5e443b;
		text-shadow: 0 0 3px #fbf7f2, 0 0 3px #fbf7f2, 0 0 5px #fbf7f2;
		transform: translateY(-50%);
	}
	.name.tasted {
		color: #000;
		font-weight: 650;
	}
	.focused .name:not(.tasted) {
		opacity: 0.6;
	}
	.focused .name.tasted {
		z-index: 1;
		font-size: 21px;
		color: var(--color-wine);
	}
	.center {
		transform: translate(-50%, -50%);
	}
	.end {
		transform: translate(-100%, -50%);
	}
</style>
