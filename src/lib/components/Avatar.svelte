<script lang="ts">
	/** Une personne, par sa photo ou ses initiales. Sa couleur est toujours la même. */
	let { name, size = 34, photo }: { name: string; size?: number; photo?: string } = $props();

	const tints = [['#B66A63', '#651B1B'], ['#A98472', '#6B4B3E'], ['#8F8F8F', '#4A4A4A'], ['#B66A63', '#8B4740'], ['#8B6858', '#3F2D26']];
	const [light, deep] = $derived(tints[[...name].reduce((sum, letter) => sum * 33 + letter.codePointAt(0)!, 7) % tints.length]);
	const initials = $derived(name.split(' ').map((word) => word.charAt(0)).join(''));
</script>

<span
	aria-hidden="true"
	style:width="{size}px"
	style:font-size="{size * 0.38}px"
	style:background="radial-gradient(circle at 30% 22%, {light}, {deep} 78%)">{#if photo}<img src={photo} alt="" />{:else}{initials}{/if}</span
>

<style>
	img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		object-fit: cover;
	}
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
