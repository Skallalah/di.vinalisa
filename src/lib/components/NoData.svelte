<script lang="ts">
	import Icon from './Icon.svelte';

	/** Un verre encore vide : le titre ou l'icône reste, l'information viendra. Partout le même signe, pour voir ce qu'il reste à remplir. */
	let { text = 'Pas de donnée à date' }: { text?: string } = $props();
</script>

<p class="no-data"><Icon name="glass" size={15} />{text}</p>

<style>
	p {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		width: fit-content;
		padding: 5px 15px 6px 13px;
		background: rgb(101 27 27 / 0.09);
		color: var(--color-wine);
		font: 650 12.5px/1.15 var(--font-ui);
		text-align: left;
		clip-path: polygon(7px 0, 100% 0, calc(100% - 7px) 100%, 0 100%);
	}
	p :global(svg) {
		flex: none;
	}
	:global(:is(.mood.dark, .on-ink)) p {
		background: rgb(255 255 255 / 0.16);
		color: #fff;
	}
</style>
