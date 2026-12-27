<script lang="ts">
	import { berryRows, grapeShade, type GrapeProgress } from '#lib/domain/progress.ts';
	import { link } from '#lib/paths.ts';

	/** Un grain par cépage goûté, à son nom, d'autant plus mûr qu'on en a bu de bouteilles. */
	let { progress, color }: { progress: GrapeProgress; color: 'red' | 'white' } = $props();

	let isListOpen = $state(false);
	const { tasted, others } = $derived(progress);
	/** Peu de cépages : de gros grains. Au-delà de dix, la grappe s'élargit. */
	const widest = $derived(tasted.length > 10 ? 4 : 3);
	const rows = $derived(berryRows(tasted, widest));
	const vins = (count: number) => `${count} vin${count > 1 ? 's' : ''}`;
	/** Le plus long mot tient dans le grain. */
	const letters = (name: string) => Math.max(7, ...name.split(/[\s-]/).map((word) => word.length));
	const breakable = (name: string) => name.replaceAll('-', '-\u200b');
</script>

<div class={color}>
	{#if tasted.length}
		<ul class="cluster" aria-label="Cépages goûtés" style:--widest={widest}>
			{#each rows as row, index (index)}
				{#each row as { slug, name, count }, place (slug)}
					<li style:grid-row={index + 1} style:grid-column="{widest - row.length + place * 2 + 1} / span 2">
						<a href={link(`/ressources/cepages/${slug}`)} aria-label="{name}, {vins(count)}" data-shade={grapeShade(count)} style:--letters={letters(name)}>
							{breakable(name)}
						</a>
					</li>
				{/each}
			{/each}
		</ul>
		<p class="legend" aria-hidden="true">
			1 vin {#each [1, 2, 3, 4] as shade (shade)}<i data-shade={shade}></i>{/each} 4 et plus
		</p>
	{:else}
		<p class="empty">Ton premier cépage apparaîtra ici.</p>
	{/if}
	{#if others.length}
		<button aria-expanded={isListOpen} onclick={() => (isListOpen = !isListOpen)}>
			{isListOpen ? 'Masquer les cépages à découvrir' : `Encore ${others.length} à découvrir`}
		</button>
		{#if isListOpen}
			<ul class="others" aria-label="Cépages à découvrir">
				{#each others as { slug, name } (slug)}<li><a href={link(`/ressources/cepages/${slug}`)}>{name}</a></li>{/each}
			</ul>
		{/if}
	{/if}
</div>

<style>
	.cluster {
		--berry: min(116px, (100vw - 24px) / var(--widest));
		display: grid;
		grid-template-columns: repeat(calc(var(--widest) * 2), calc(var(--berry) / 2));
		/* Les rangs s'emboîtent comme de vrais grains. */
		grid-auto-rows: calc(var(--berry) * 0.88);
		justify-content: center;
		margin-inline: calc(-1 * var(--gutter));
		padding: 18px 0 calc(var(--berry) * 0.12 + 14px);
	}
	.cluster a {
		display: grid;
		place-items: center;
		width: var(--berry);
		padding-inline: 8%;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(circle at 32% 20%, rgb(255 255 255 / 0.5), transparent 26%), var(--skin);
		box-shadow: inset -6px -8px 16px rgb(0 0 0 / 0.16);
		color: var(--ink);
		font-size: min(16px, var(--berry) * 0.82 / (var(--letters) * 0.56));
		font-weight: 700;
		line-height: 1.1;
		text-align: center;
	}
	.cluster a:active {
		filter: brightness(0.88);
	}
	[data-shade] {
		--ink: #fff;
	}
	.red [data-shade='1'] {
		--skin: #dcbccb;
		--ink: #2a0f24;
	}
	.red [data-shade='2'] {
		--skin: #97587c;
	}
	.red [data-shade='3'] {
		--skin: #672f58;
	}
	.red [data-shade='4'] {
		--skin: #35142e;
	}
	.white [data-shade='1'] {
		--skin: #f0edc2;
		--ink: #2c2a08;
	}
	.white [data-shade='2'] {
		--skin: #dcd886;
		--ink: #2c2a08;
	}
	.white [data-shade='3'] {
		--skin: #b9b84c;
		--ink: #1f1e05;
	}
	.white [data-shade='4'] {
		--skin: #6c6e1f;
	}
	.legend {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 700;
	}
	.legend i {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--skin);
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
	}
	.empty {
		padding: 24px 0 8px;
		text-align: center;
	}
	button {
		display: block;
		min-height: 48px;
		margin: 10px auto 0;
		font-weight: 700;
		color: var(--accent);
	}
	.others {
		columns: 2;
		column-gap: 20px;
	}
	.others a {
		display: flex;
		align-items: center;
		min-height: 44px;
		line-height: 1.2;
		color: var(--text-soft);
	}
	.others li {
		break-inside: avoid;
	}
</style>
