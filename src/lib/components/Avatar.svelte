<script lang="ts">
	/** Une personne, par ses initiales. Sa couleur est toujours la même. */
	let { name, size = 34 }: { name: string; size?: number } = $props();

	/* Des aplats de gris : le bordeaux reste réservé à ce qui est goûté ou choisi. */
	const tints = [['#c9c7c5', '#000'], ['#5c5a58', '#fff'], ['#8a8785', '#000'], ['#3f3c3a', '#fff'], ['#e4e2df', '#000']];
	const [fill, ink] = $derived(tints[[...name].reduce((sum, letter) => sum * 33 + letter.codePointAt(0)!, 7) % tints.length]);
	const initials = $derived(name.split(' ').map((word) => word.charAt(0)).join(''));
</script>

<span
	aria-hidden="true"
	style:width="{size}px"
	style:font-size="{size * 0.36}px"
	style:background={fill}
	style:color={ink}>{initials}</span
>

<style>
	span {
		display: inline-grid;
		flex: none;
		place-items: center;
		aspect-ratio: 1;
		clip-path: polygon(18% 0, 100% 0, 82% 100%, 0 100%);
		font-style: italic;
		font-weight: 800;
	}
</style>
