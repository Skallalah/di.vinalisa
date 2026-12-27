<script lang="ts">
	import { corks } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import Icon from '../Icon.svelte';

	/** Les quatre bouchons de l'infographie : leurs forces, puis leur faiblesse. */
</script>

{#each corks as { name, drawing, pros, cons } (name)}
	<section>
		<Drawing name={drawing} size={92} />
		<div>
			<h2>{name}</h2>
			<ul>
				{#each pros as text (text)}<li><Icon name="check" size={20} />{typeset(text)}</li>{/each}
				{#each cons as text (text)}<li><Icon name="minus" size={20} />{typeset(text)}</li>{/each}
			</ul>
		</div>
	</section>
{/each}

<style>
	section {
		display: grid;
		grid-template-columns: 92px 1fr;
		align-items: center;
		gap: 20px;
		padding: 20px 18px;
		background: var(--color-linen);
		color: var(--color-ink);
	}
	h2 {
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-wine);
	}
	ul {
		display: grid;
		gap: 7px;
		margin-top: 10px;
	}
	li {
		display: grid;
		grid-template-columns: 20px 1fr;
		gap: 9px;
		line-height: 1.28;
	}
	li :global(svg) {
		color: var(--color-brown);
	}
</style>
