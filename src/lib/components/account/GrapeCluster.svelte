<script lang="ts">
	import { berryRows, type GrapeCount } from '#lib/domain/progress.ts';

	/** Une baie par cépage. Mûre quand il est goûté, avec son nombre de vins ; transparente sinon. */
	let { grapes, color }: { grapes: readonly GrapeCount[]; color: 'red' | 'white' } = $props();

	let picked = $state('');
	const rows = $derived(berryRows(grapes));
	const chosen = $derived(grapes.find(({ slug }) => slug === picked) ?? grapes[0]);
</script>

<div class={['cluster', color]} role="group" aria-label={color === 'red' ? 'Raisins noirs' : 'Raisins blancs'}>
	{#each rows as row, index (index)}
		<div class="row">
			{#each row as { slug, name, count } (slug)}
				<button
					class={{ ripe: count }}
					aria-pressed={chosen.slug === slug}
					aria-label="{name}, {count ? `${count} vin${count > 1 ? 's' : ''}` : 'pas encore goûté'}"
					onclick={() => (picked = slug)}
				>
					{count || ''}
				</button>
			{/each}
		</div>
	{/each}
</div>
<p aria-live="polite">
	<strong>{chosen.name}</strong>
	<span>{chosen.count ? `${chosen.count} vin${chosen.count > 1 ? 's' : ''}` : 'Pas encore goûté'}</span>
	<a href="/ressources/cepages/{chosen.slug}">Voir le cépage</a>
</p>

<style>
	.cluster {
		display: grid;
		justify-content: center;
		padding: 18px 0 8px;
	}
	.row {
		display: flex;
		justify-content: center;
	}
	/* Les rangs s'emboîtent comme de vraies baies. */
	.row + .row {
		margin-top: -5px;
	}
	button {
		position: relative;
		width: min(46px, 12.500vw);
		aspect-ratio: 1;
		border-radius: 50%;
		color: #fff;
		font-size: 16px;
		font-weight: 800;
		background: radial-gradient(circle at 34% 28%, #fff, rgb(255 255 255 / 0) 42%), rgb(139 104 88 / 0.15);
		box-shadow: inset 0 0 0 1px rgb(101 60 45 / 0.2);
	}
	/* Une grappe n'est jamais régulière : chaque baie a sa taille et sa place. */
	button:nth-child(3n + 1) {
		transform: translateY(3px) scale(1.05);
	}
	button:nth-child(4n + 2) {
		transform: translate(1px, -3px) scale(0.95);
	}
	.row:nth-child(even) button:nth-child(5n + 3) {
		transform: translate(-1px, 2px) scale(1.07);
	}
	.red .ripe {
		background:
			radial-gradient(circle at 32% 24%, rgb(255 255 255 / 0.72), rgb(255 255 255 / 0) 24%),
			radial-gradient(circle at 70% 84%, rgb(190 120 170 / 0.55), transparent 42%),
			radial-gradient(circle at 42% 38%, #6d3560, #35152f 62%, #1e0b1c);
		box-shadow: 0 4px 7px -2px rgb(40 10 30 / 0.55);
	}
	.white .ripe {
		color: #2c2a08;
		background:
			radial-gradient(circle at 32% 24%, rgb(255 255 255 / 0.9), rgb(255 255 255 / 0) 26%),
			radial-gradient(circle at 70% 84%, rgb(255 246 170 / 0.8), transparent 44%),
			radial-gradient(circle at 42% 38%, #dbd877, #aeb043 64%, #82852a);
		box-shadow: 0 4px 7px -2px rgb(70 70 10 / 0.5);
	}
	[aria-pressed='true'] {
		z-index: 1;
		outline: 2.500px solid var(--accent);
		outline-offset: 1px;
	}
	button:focus-visible {
		z-index: 2;
		outline: 3px solid var(--color-terracotta);
	}
	p {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		column-gap: 14px;
		min-height: 66px;
		margin-top: 12px;
	}
	strong {
		align-self: end;
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.03em;
	}
	span {
		grid-row: 2;
		align-self: start;
		font-weight: 600;
		color: var(--text-soft);
	}
	a {
		grid-area: 1 / 2 / 3 / 3;
		display: grid;
		place-items: center;
		min-height: 44px;
		font-weight: 700;
		color: var(--accent);
	}
</style>
