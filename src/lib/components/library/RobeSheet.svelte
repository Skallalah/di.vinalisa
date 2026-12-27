<script lang="ts">
	import { hueNotes, robeCriteria } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { robeHues } from '#lib/domain/robe.ts';
	import { link } from '#lib/paths.ts';

	/** « La robe », d'après les trois infographies : les critères, puis la couleur des rouges et celle des blancs. */
	const colors = [
		{ id: 'red', title: 'La couleur des rouges' },
		{ id: 'white', title: 'La couleur des blancs' }
	] as const;
</script>

{#each robeCriteria as { title, text, cases } (title)}
	<section class="criterion on-linen">
		<h2>{title}</h2>
		<p>{typeset(text)}</p>
		<dl>{#each cases as { label, text } (label)}<div><dt>{label}</dt><dd>{typeset(text)}</dd></div>{/each}</dl>
	</section>
{/each}
{#each colors as { id, title } (id)}
	<section>
		<h2 class="hues-title">{title}</h2>
		<p class="end">Vin jeune</p>
		<ol>
			{#each robeHues[id] as hue (hue.id)}
				<li>
					<img src={link(`/robes/couchees/${hue.id}.webp`)} alt="Verre de vin, robe {hue.label.toLowerCase()}" loading="lazy" />
					<div>
						<h3>{hue.label}</h3>
						<b>{hueNotes[hue.id].age}</b>
						<ul>{#each hueNotes[hue.id].examples as example (example)}<li>{typeset(example)}</li>{/each}</ul>
					</div>
				</li>
			{/each}
		</ol>
		<p class="end">Vieux vin</p>
	</section>
{/each}

<style>
	.on-linen {
		padding: 22px 20px 24px;
		background: #dccbc2;
		color: var(--color-ink);
	}
	h2 {
		font: 400 31px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.on-linen h2 {
		color: var(--color-wine);
	}
	.on-linen p {
		margin-top: 6px;
		font-size: 17px;
		line-height: 1.32;
	}
	dl {
		display: grid;
		gap: 12px;
		margin-top: 14px;
	}
	dt {
		font-weight: 800;
	}
	dd {
		line-height: 1.35;
	}
	.hues-title {
		margin-top: 34px;
	}
	.end {
		margin-block: 18px 4px;
		font: italic 400 20px/1.2 var(--font-accent);
		text-align: right;
	}
	/* Le trait du temps, à droite, du vin jeune au vieux vin. */
	ol {
		position: relative;
		border-right: 1.5px solid rgb(255 255 255 / 0.7);
	}
	ol > li {
		display: grid;
		grid-template-columns: 43% 1fr;
		align-items: center;
		gap: 16px;
		padding-block: 14px;
	}
	img {
		width: calc(100% + var(--gutter));
		max-width: none;
		margin-left: calc(-1 * var(--gutter));
	}
	h3 {
		font: 800 21px/1 var(--font-ui);
		letter-spacing: -0.01em;
	}
	b {
		display: block;
		margin-block: 3px 7px;
		font: 400 24px/1.05 var(--font-display);
		letter-spacing: -0.02em;
	}
	ul {
		display: grid;
		gap: 3px;
		padding-right: 12px;
		font-size: 14.5px;
		line-height: 1.25;
	}
</style>
