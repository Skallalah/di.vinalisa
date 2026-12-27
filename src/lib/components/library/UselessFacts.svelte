<script lang="ts">
	import { uselessFacts } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import RichText from '../RichText.svelte';

	/** Les infographies « Savoir inutile » : l'image sur le lin, l'explication en dessous. */
	const colors = ['var(--color-wine)', 'var(--color-grey)', 'var(--color-brown)'];
	const tallest = 48;
</script>

<ol>
	{#each uselessFacts as { picture, text } (text)}
		<li>
			<div class="picture">
				{#if picture.kind === 'bars'}
					<dl>
						{#each picture.bars as { name, value }, index (name)}
							<div><dt>{name}</dt><dd style:height="{(value / tallest) * 170}px" style:background={colors[index]} style:color={index === 1 ? '#000' : '#fff'}>{value}</dd></div>
						{/each}
					</dl>
					<p class="unit">{picture.unit}</p>
				{:else if picture.kind === 'drawing'}
					<div class="drawing">
						<Drawing name={picture.drawing} size={150} />
						<div><h2>{typeset(picture.title)}</h2><b>{picture.word}</b></div>
					</div>
				{:else}
					<div class="shares">
						{#each picture.rows as { count, percent } (count)}
							<div><p><b>{count}</b>cépages</p><svg viewBox="0 0 44 10" width="44" aria-hidden="true"><path d="M0 5h42M38 1l5 4-5 4" /></svg><p><b>{percent} %</b>des surfaces plantées</p></div>
						{/each}
					</div>
				{/if}
			</div>
			<div class="text"><RichText {text} /></div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		gap: 20px;
		margin-inline: calc(12px - var(--gutter));
	}
	li {
		color: var(--color-wine);
	}
	.picture {
		padding: 28px 18px 24px;
		background: var(--color-linen);
	}
	/* Le texte sur la terre cuite des originales, un ton plus sombre : le blanc s'y lit. */
	.text {
		padding: 20px 22px 24px;
		background: #94463f;
		color: #fff;
		font-size: 17px;
		line-height: 1.45;
	}
	dl {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 18px;
		border-bottom: 1px solid rgb(0 0 0 / 0.2);
	}
	dl div {
		flex: 0 1 82px;
	}
	dt {
		margin-bottom: 7px;
		font: 400 18px/1 var(--font-display);
		color: var(--color-ink);
		text-align: center;
	}
	dd {
		display: grid;
		place-items: center;
		border-radius: 6px 6px 0 0;
		font: 400 30px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.unit {
		margin-top: 9px;
		font-size: 14px;
		color: var(--color-ink);
	}
	.drawing {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.drawing > :global(i) {
		color: var(--color-ink);
	}
	.drawing > div {
		flex: 1;
		text-align: center;
	}
	h2 {
		font-size: 19px;
		line-height: 1.12;
		text-transform: uppercase;
		color: #9c4d46;
	}
	b {
		display: block;
		font: 400 32px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
	}
	.drawing b {
		margin-top: 12px;
		text-transform: uppercase;
		font-size: 28px;
	}
	.shares {
		display: grid;
		gap: 20px;
	}
	.shares div {
		display: grid;
		grid-template-columns: 1fr 44px 1.3fr;
		align-items: center;
		text-align: center;
	}
	.shares p {
		font-size: 14px;
		font-weight: 600;
		line-height: 1.25;
		color: var(--color-ink);
	}
	.shares b {
		font-size: 44px;
	}
	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.2;
	}
</style>
