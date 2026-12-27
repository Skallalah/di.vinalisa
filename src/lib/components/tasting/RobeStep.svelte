<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import HuePicker from '#lib/components/HuePicker.svelte';
	import ScaleSlider from '#lib/components/ScaleSlider.svelte';
	import WineGlass from '#lib/components/WineGlass.svelte';
	import { universes } from '#lib/design/universes.ts';
	import type { Scale } from '#lib/domain/robe.ts';
	import type { NoteEditor } from '#lib/state/note-editor.ts';

	const settings = [
		{ key: 'intensity', label: 'Intensité', lowLabel: 'Faible', highLabel: 'Forte' },
		{ key: 'clarity', label: 'Limpidité', lowLabel: 'Trouble', highLabel: 'Limpide' },
		{ key: 'viscosity', label: 'Viscosité', lowLabel: 'Fluide', highLabel: 'Grasse' }
	] as const;

	let { editor }: { editor: NoteEditor } = $props();
	const draft = $derived(editor.current);
	let activeKey = $state<(typeof settings)[number]['key']>('intensity');
	const setting = $derived(settings.find(({ key }) => key === activeKey)!);
	let glass = $state<WineGlass>();
	let isGlassLive = $state(true);
	let screen = $state({ width: 390, height: 780 });
	let controlsHeight = $state(330);
	let headerHeight = $state(100);

	/** Le verre prend toute la place entre le titre et les réglages. */
	const framing = $derived.by(() => {
		const room = screen.height - headerHeight - controlsHeight;
		const width = Math.min(room / 1.24, screen.width * 0.78);
		const top = headerHeight + (room - width * 1.24) / 2;
		return { x: 0.5, y: (top + width * 0.73) / screen.height, width };
	});

	function choose(key: typeof activeKey) {
		activeKey = key;
		// Les larmes ne se voient que sur une paroi mouillée.
		if (key === 'viscosity') glass?.swirl();
	}
	function change(value: Scale) {
		editor.setRobe({ [activeKey]: value });
		if (activeKey === 'viscosity') glass?.swirl();
	}
</script>

<svelte:head><title>La robe | Di.Vinalisa</title></svelte:head>

{#if draft}
<PageMood universe="tasting">
	<div class="screen" bind:clientWidth={screen.width} bind:clientHeight={screen.height}>
		<WineGlass bind:this={glass} bind:isLive={isGlassLive} robe={draft.robe} mood={universes.tasting} {framing} />
		<header bind:clientHeight={headerHeight}>
			<TastingHeader main="La robe" sub={isGlassLive ? 'incline le verre du doigt' : 'choisis la teinte la plus proche'} />
		</header>
		<div class="controls" bind:clientHeight={controlsHeight}>
			<HuePicker
				color={draft.color}
				value={draft.robe.hue}
				onchange={(hue) => editor.setRobe({ hue })}
			/>
			<div class="settings">
				{#each settings as option (option.key)}
					<button aria-pressed={activeKey === option.key} onclick={() => choose(option.key)}>
						{option.label}
					</button>
				{/each}
			</div>
			<ScaleSlider
				label={setting.label}
				lowLabel={setting.lowLabel}
				highLabel={setting.highLabel}
				value={draft.robe[setting.key]}
				onchange={change}
			/>
			<TastingFooter />
		</div>
	</div>
</PageMood>
{/if}

<style>
	.screen {
		position: relative;
		height: calc(100svh - var(--bottom-height));
		/* Téléphone couché : l'écran défile au lieu de se tasser. */
		min-height: 500px;
		overflow: hidden;
	}
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 0;
		padding-bottom: 12px;
		pointer-events: none;
	}
	header :global(.sub) {
		font-size: 21px;
	}
	.controls {
		position: absolute;
		inset: auto 0 0;
		padding: 14px var(--gutter) 30px;
		/* La jambe du verre passe entre les teintes, puis s'efface sous les réglages. */
		background: linear-gradient(transparent 50px, var(--solid) 120px);
	}
	.settings {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		margin-top: 6px;
	}
	button {
		position: relative;
		min-height: 44px;
		font-weight: 600;
		color: var(--text-soft);
	}
	button::after {
		content: '';
		position: absolute;
		inset: auto 22% 6px;
		height: 3px;
		background: var(--accent);
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	button[aria-pressed='true'] {
		color: currentColor;
		font-weight: 800;
	}
	button[aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
</style>
