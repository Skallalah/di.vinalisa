<script lang="ts">
	import Icon from './Icon.svelte';

	/** Un verre encore vide : le titre reste, l'information viendra. */
	let { isDark = false }: { isDark?: boolean } = $props();
</script>

<p class={{ dark: isDark }}><Icon name="glass" size={20} />Pas de donnée à date</p>

<style>
	p {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		gap: 9px;
		width: fit-content;
		padding: 9px 24px 10px 20px;
		background: #ecebe9;
		color: #5c5a58;
		font: 600 14px/1.3 var(--font-ui);
		clip-path: polygon(11px 0, 100% 0, calc(100% - 11px) 100%, 0 100%);
	}
	.dark {
		background: rgb(255 255 255 / 0.13);
		color: rgb(255 255 255 / 0.82);
	}
</style>
