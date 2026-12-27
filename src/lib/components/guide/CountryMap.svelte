<script lang="ts">
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';

	/** Toute la France, toujours entière. Toucher une région, ou son nom, ouvre sa page. */
	let { tasted, onopen }: { tasted: ReadonlySet<string>; onopen: (name: RegionName) => void } = $props();

	const view = { left: 32, top: 0, width: 512, height: 524 };
	/** Le nom de chaque région, là où il ne cache ni ses vignes ni ses voisines. */
	const labels: readonly { name: RegionName; x: number; y: number; align: 'start' | 'center' | 'end' }[] = [
		{ name: 'Champagne', x: 362, y: 84, align: 'center' },
		{ name: 'Alsace', x: 468, y: 146, align: 'end' },
		{ name: 'Loire', x: 228, y: 164, align: 'center' },
		{ name: 'Bourgogne', x: 418, y: 196, align: 'center' },
		{ name: 'Jura', x: 442, y: 238, align: 'start' },
		{ name: 'Savoie', x: 462, y: 290, align: 'start' },
		{ name: 'Rhône', x: 376, y: 336, align: 'end' },
		{ name: 'Bordelais', x: 154, y: 334, align: 'end' },
		{ name: 'Sud-Ouest', x: 168, y: 482, align: 'center' },
		{ name: 'Provence', x: 432, y: 464, align: 'center' },
		{ name: 'Languedoc-Roussillon', x: 340, y: 508, align: 'center' },
		{ name: 'Corse', x: 506, y: 403, align: 'center' }
	];
	let pressed = $state('');
</script>

<nav aria-label="Carte des régions" style:aspect-ratio="{view.width} / {view.height}">
	<svg viewBox="{view.left} {view.top} {view.width} {view.height}" aria-hidden="true">
		<path class="land" d={landPath} />
		{#each regionShapes as { name, path } (name)}
			<path class={['region', { tasted: tasted.has(name), pressed: pressed === name }]} d={path} />
		{/each}
		<!-- Une bordure invisible agrandit les petites régions sous le doigt. -->
		{#each regionShapes as { name, path } (name)}
			<path
				class="touch"
				role="presentation"
				data-region={name}
				d={path}
				onpointerdown={() => (pressed = name)}
				onpointerleave={() => (pressed = '')}
				onclick={() => onopen(name)}
			/>
		{/each}
	</svg>
	{#each labels as { name, x, y, align } (name)}
		<a
			href="/regions/{regionSlug(name)}"
			class={[align, { tasted: tasted.has(name) }]}
			style:left="{((x - view.left) / view.width) * 100}%"
			style:top="{((y - view.top) / view.height) * 100}%"
			onpointerdown={() => (pressed = name)}
			onpointerleave={() => (pressed = '')}
		>
			{name}{#if tasted.has(name)}<span class="visually-hidden">, déjà goûtée</span>{/if}
		</a>
	{/each}
</nav>

<style>
	nav {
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
	a {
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
	a.tasted {
		color: #000;
		font-weight: 650;
	}
	.center {
		transform: translate(-50%, -50%);
	}
	.end {
		transform: translate(-100%, -50%);
	}
</style>
