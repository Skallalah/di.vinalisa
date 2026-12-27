<script lang="ts" module>
	/** On retrouve la couleur choisie en revenant sur la fiche. */
	let lastStyle = 0;
</script>

<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import { winemaking, type WineStyle } from '#lib/domain/library.ts';
	import Drawing from '../Drawing.svelte';
	import Steps from './Steps.svelte';

	/** L'infographie de la vinification, de haut en bas : une étape, une flèche, l'étape suivante. */
	const styles: readonly { id: WineStyle; label: string; title: string }[] = [
		{ id: 'red', label: 'Rouge', title: 'des vins rouges' },
		{ id: 'white', label: 'Blanc', title: 'des vins blancs' },
		{ id: 'rose', label: 'Rosé', title: 'des vins rosés' }
	];
	let index = $state(lastStyle);
	const { arrow, steps } = $derived(winemaking[styles[index].id]);
</script>

<Steps label="Couleur du vin" options={styles.map(({ label }) => label)} value={index} onchange={(next) => (index = lastStyle = next)} />
<ol aria-label="Étapes" style:--arrow={arrow}>
	{#each steps as { title, drawings, text, stages } (title)}
		<li class={{ long: stages }}>
			<div class="drawings">
				{#each drawings as name (name)}<Drawing {name} size={drawings.length > 1 ? 62 : 96} />{/each}
			</div>
			<div class="words">
				<h2>{title}</h2>
				{#if text}<p>{typeset(text)}</p>{/if}
				{#if stages}
					<ul>
						{#each stages as { name, formula } (name)}<li><strong>{name}</strong>{#if formula}<span>{formula}</span>{/if}</li>{/each}
					</ul>
				{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		margin-inline: calc(-1 * var(--gutter));
	}
	ol > li {
		position: relative;
		display: grid;
		grid-template-columns: 128px 1fr;
		align-items: center;
		gap: 18px;
		min-height: 150px;
		padding: 30px var(--gutter) 34px;
	}
	/* Les étapes longues reposent sur le bandeau gris des infographies. */
	.long {
		background: #dedbd7;
	}
	/* La flèche a la couleur du vin. */
	ol > li:not(:last-child)::after {
		content: '';
		position: absolute;
		z-index: 1;
		left: 50%;
		bottom: -11px;
		width: 104px;
		height: 22px;
		translate: -50%;
		background: var(--arrow);
		clip-path: polygon(0 0, 100% 0, 50% 100%);
	}
	.drawings {
		display: flex;
		justify-content: center;
		align-items: flex-end;
		gap: 4px;
		color: #3b332f;
	}
	h2 {
		font: 400 26px/1.05 var(--font-display);
		letter-spacing: -0.025em;
		color: #6f4f41;
	}
	p {
		margin-top: 8px;
		font-size: 16px;
		line-height: 1.36;
	}
	ul {
		display: grid;
		gap: 9px;
		margin-top: 10px;
	}
	strong {
		display: block;
		font: 500 18px/1.2 var(--font-display);
	}
	span {
		display: block;
		margin-top: 2px;
		font-size: 15px;
		line-height: 1.3;
	}
</style>
