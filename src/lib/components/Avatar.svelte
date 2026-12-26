<script lang="ts">
	/** Une personne, par ses initiales. Sa couleur est toujours la même. */
	let { name, size = 34 }: { name: string; size?: number } = $props();

	const tints = [['#B66A63', '#651B1B'], ['#D9B25A', '#8B6858'], ['#7E9470', '#38452F'], ['#8C7BB0', '#3D2C55'], ['#6F98A3', '#22434D']];
	const [light, deep] = $derived(tints[[...name].reduce((sum, letter) => sum * 33 + letter.codePointAt(0)!, 7) % tints.length]);
	const initials = $derived(name.split(' ').map((word) => word.charAt(0)).join(''));
</script>

<span
	aria-hidden="true"
	style:width="{size}px"
	style:font-size="{size * 0.38}px"
	style:background="radial-gradient(circle at 30% 22%, {light}, {deep} 78%)">{initials}</span
>

<style>
	span {
		display: inline-grid;
		flex: none;
		place-items: center;
		aspect-ratio: 1;
		border-radius: 50%;
		box-shadow: 0 0 0 1.5px rgb(255 255 255 / 0.55);
		color: #fff;
		font-weight: 700;
		letter-spacing: 0.01em;
	}
</style>
