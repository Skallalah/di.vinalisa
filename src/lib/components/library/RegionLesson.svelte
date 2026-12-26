<script lang="ts">
	import FranceMap from '../FranceMap.svelte';

	let selected = $state('Bourgogne');
</script>

<div><FranceMap selected={[selected]} tasted={new Set()} isDark={false} onselect={(name) => (selected = name)} /></div>
<p aria-live="polite">{selected}</p>
<a href="/regions">Ouvrir la carte des régions</a>

<style>
	div {
		position: relative;
		height: 400px;
		margin-inline: calc(-1 * var(--gutter));
	}
	p {
		font: 400 clamp(38px, 12vw, 58px)/1 var(--font-display);
		letter-spacing: -0.045em;
		text-align: center;
	}
	a {
		justify-self: center;
		padding: 14px 26px;
		border-radius: 999px;
		background: var(--color-ink);
		color: #fff;
		font-weight: 800;
	}
</style>
