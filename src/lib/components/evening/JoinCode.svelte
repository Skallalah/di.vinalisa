<script lang="ts">
	import { encode } from 'uqr';
	import { link } from '#lib/paths.ts';

	/** Le code de la soirée, à lire à voix haute ou à scanner. */
	let { code }: { code: string } = $props();

	const matrix = $derived(encode(`${location.origin}${link('/soiree/rejoindre')}?code=${code}`, { border: 0 }).data);
	const dots = $derived(
		matrix.flatMap((row, y) => row.flatMap((isDark, x) => (isDark ? [`M${x} ${y}h1v1h-1z`] : []))).join('')
	);
</script>

<div class="pass">
	<svg viewBox="0 0 {matrix.length} {matrix.length}" role="img" aria-label="QR code de la soirée" shape-rendering="crispEdges">
		<path d={dots} />
	</svg>
	<div class="words">
		<span>Le code</span>
		<strong>{code}</strong>
	</div>
</div>

<style>
	/* Un carton d'invitation, coupé en biais comme les bandeaux de la charte. */
	.pass {
		display: grid;
		grid-template-columns: 38% 1fr;
		align-items: center;
		gap: 18px;
		padding: 34px var(--gutter) 34px;
		background: #fff;
		color: var(--color-wine);
		clip-path: polygon(0 20px, 100% 0, 100% calc(100% - 20px), 0 100%);
	}
	svg {
		width: 100%;
		fill: var(--color-wine);
	}
	.words {
		display: grid;
		gap: 2px;
		min-width: 0;
	}
	span {
		font: italic 400 21px/1 var(--font-accent);
	}
	strong {
		font: 400 clamp(46px, 14.500vw, 66px)/0.95 var(--font-display);
		letter-spacing: -0.02em;
	}
	/* Petit téléphone : la table doit rester visible sous le code. */
	@media (max-height: 720px) {
		.pass {
			grid-template-columns: 27% 1fr;
			padding-block: 25px;
		}
	}
</style>
