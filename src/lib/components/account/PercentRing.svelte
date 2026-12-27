<script lang="ts">
	/** Une part accomplie : l'anneau se referme à 100 %. */
	let { percent, size = 58 }: { percent: number; size?: number } = $props();
</script>

<span style:width="{size}px" style:--part="{percent}%" style:font-size="{size * 0.27}px"><b>{percent}&nbsp;%</b></span>

<style>
	span {
		display: grid;
		flex: none;
		place-items: center;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(closest-side, var(--solid) 80%, transparent 81.500%), conic-gradient(var(--accent) var(--part), var(--rule) 0);
	}
	b {
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.03em;
	}
</style>
