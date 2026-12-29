<script lang="ts">
	import { uselessFacts } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import RichText from '../RichText.svelte';
	import Page from './Page.svelte';

	/** Les infographies « Savoir inutile », une par page : ce qu'on voit, puis ce qu'il faut en retenir. */
	const colors = ['var(--color-wine)', 'var(--color-grey)', 'var(--color-linen)'];
	const tallest = 48;
</script>

{#each uselessFacts as { picture, text }, index (text)}
	<Page kind="Savoirs inutiles">
		{#if !index}<h1 class="visually-hidden">Savoirs inutiles</h1>{/if}
		<div class="picture">
			{#if picture.kind === 'bars'}
				<dl>
					{#each picture.bars as { name, value }, at (name)}
						<div><dt>{name}</dt><dd style:height="calc(min(250px, 32svh) * {value / tallest})" style:background={colors[at]} style:color={at ? '#000' : '#fff'}>{value}</dd></div>
					{/each}
				</dl>
				<p class="unit">{picture.unit}</p>
			{:else if picture.kind === 'drawing'}
				<div class="drawing">
					<Drawing name={picture.drawing} size={226} />
					<h2>{typeset(picture.title)}</h2>
					<b>{picture.word}</b>
				</div>
			{:else}
				<div class="shares">
					{#each picture.rows as { count, percent } (count)}
						<div>
							<p><b>{count}</b> cépages</p>
							<!-- La barre entière, ce sont toutes les vignes du monde. -->
							<i aria-hidden="true"><span style:width="{percent}%"></span></i>
							<p><b>{percent} %</b> des surfaces plantées</p>
						</div>
					{/each}
				</div>
			{/if}
		</div>
		<div class="text"><RichText {text} /></div>
	</Page>
{/each}

<style>
	dl {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 16px;
		border-bottom: 1.500px solid #fff;
	}
	dl div {
		flex: 0 1 92px;
	}
	dt {
		margin-bottom: 8px;
		font: 400 25px/1 var(--font-display);
		text-align: center;
	}
	dd {
		display: grid;
		place-items: center;
		font: 400 46px/1 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
		transform-origin: bottom;
	}
	.unit {
		margin-top: 12px;
		font-size: 18px;
		font-weight: 600;
		text-align: center;
	}
	.drawing {
		display: grid;
		justify-items: center;
		text-align: center;
	}
	h2 {
		margin-top: 18px;
		font-size: 23px;
		line-height: 1.1;
		text-transform: uppercase;
	}
	b {
		font: 400 62px/0.95 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.drawing b {
		margin-top: 10px;
		font-size: clamp(50px, 14.500vw, 62px);
	}
	.shares {
		display: grid;
		gap: 44px;
	}
	.shares p {
		font-size: 20px;
		font-weight: 700;
	}
	i {
		display: block;
		height: 20px;
		margin-block: 12px 16px;
		background: rgb(255 255 255 / 0.28);
		transform: skewX(-24deg);
	}
	i span {
		display: block;
		height: 100%;
		background: var(--color-wine);
	}
	.drawing :global(i) {
		width: min(226px, 27svh);
		height: min(226px, 27svh);
	}
	.text {
		font: 500 20px/1.36 var(--font-ui);
		text-align: center;
		text-wrap: pretty;
	}
</style>
