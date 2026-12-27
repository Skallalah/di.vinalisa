<script lang="ts">
	import { aromaFamilies } from '#lib/domain/aromas.ts';
	import AromaIcon from '../AromaIcon.svelte';

	/** Le geste, puis les arômes rangés par famille. Rien à toucher : on lit, on repère. */
	const gestures = [
		{ title: 'Sans tourner', text: 'Sens le vin, le verre immobile.' },
		{ title: 'Après rotation', text: 'Fais-le tourner légèrement, puis sens à nouveau.' }
	];
</script>

<ol>{#each gestures as { title, text } (title)}<li><h2>{title}</h2><p>{text}</p></li>{/each}</ol>
{#each aromaFamilies as { label, aromas } (label)}
	<section>
		<h2>{label}</h2>
		<ul>{#each aromas as { id, label } (id)}<li><i><AromaIcon {id} /></i>{label}</li>{/each}</ul>
	</section>
{/each}

<style>
	ol {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	ol li {
		padding: 16px 16px 20px;
		background: #dccbc2;
		color: var(--color-ink);
		line-height: 1.32;
	}
	ol h2 {
		margin-bottom: 6px;
		font: 400 23px/1.05 var(--font-display);
		letter-spacing: -0.025em;
		color: var(--color-wine);
	}
	/* La famille, dans le bandeau rosé des fiches cépages. */
	section h2 {
		margin: 18px calc(-1 * var(--gutter)) 22px;
		padding: 9px var(--gutter) 11px;
		background: #a87f7e;
		font: italic 800 23px/1 var(--font-ui);
		letter-spacing: -0.015em;
		color: #fff;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 22px 0;
	}
	ul li {
		flex: 0 0 33.3%;
		display: grid;
		justify-items: center;
		gap: 9px;
		font-weight: 600;
		text-align: center;
	}
	i {
		width: 74px;
		height: 74px;
	}
</style>
