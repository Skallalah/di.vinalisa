<script lang="ts">
	/**
	 * Le dégradé flou du logo, en mouvement lent. La première couleur est le fond,
	 * les suivantes sont des taches. Changer la palette fond les couleurs.
	 */
	let { palette, intensity = 1 }: { palette: readonly string[]; intensity?: number } = $props();
</script>

<div class="gradient" style:background-color={palette[0]} aria-hidden="true">
	{#each palette.slice(1) as color, index (index)}
		<i style:background-color={color} style:opacity={intensity}></i>
	{/each}
</div>

<style>
	.gradient {
		position: absolute;
		inset: 0;
		overflow: hidden;
		transition: background-color var(--motion-slow) var(--motion-ease-out);
	}
	i {
		position: absolute;
		width: 130%;
		aspect-ratio: 1;
		mask-image: radial-gradient(closest-side, #000, rgb(0 0 0 / 0.55) 45%, transparent);
		transition: background-color var(--motion-slow) var(--motion-ease-out);
		animation: drift 19s ease-in-out infinite alternate;
	}
	i:nth-child(1) {
		top: -22%;
		right: -62%;
	}
	i:nth-child(2) {
		top: 30%;
		left: -70%;
		animation-duration: 23s;
		animation-direction: alternate-reverse;
	}
	i:nth-child(3) {
		bottom: -22%;
		right: -45%;
		animation-duration: 27s;
	}
	i:nth-child(4) {
		top: -18%;
		left: -50%;
		animation-duration: 31s;
		animation-direction: alternate-reverse;
	}
	@keyframes drift {
		to {
			transform: translate(-14%, 12%) scale(1.18);
		}
	}
</style>
