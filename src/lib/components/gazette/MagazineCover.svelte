<script lang="ts">
	import type { Magazine } from '#lib/domain/magazines.ts';
	import { link } from '#lib/paths.ts';

	/** La couverture d'un numéro de la Gazette, composée comme l'original. Remplit son parent. */
	let { magazine }: { magazine: Magazine } = $props();
</script>

<div class="cover">
	<strong>La Gazette</strong>
	<p class="date"><span>{magazine.date}<i></i>N° {magazine.number}</span><span>Magazine</span></p>
	<h3>{#each magazine.title.split(' ') as word (word)}<span>{word}</span>{' '}{/each}</h3>
	<img src={link('/gazette/nature-morte.jpg')} alt="" />
	<ul>{#each magazine.headlines as headline (headline)}<li>{headline}</li>{/each}</ul>
</div>

<style>
	.cover {
		position: relative;
		height: 100%;
		padding: 9cqw 0 0;
		overflow: hidden;
		background: #f3f2f1;
		color: #000;
	}
	strong {
		display: block;
		font: 400 16.600cqw/1 var(--font-display);
		letter-spacing: -0.045em;
		text-align: center;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.date {
		display: flex;
		justify-content: space-between;
		padding: 5cqw 6cqw 0;
		font-size: 3.600cqw;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.date i {
		display: inline-block;
		width: 1px;
		height: 1em;
		margin: 0 2cqw;
		background: currentColor;
		vertical-align: -0.1em;
	}
	h3 {
		position: absolute;
		top: 39cqw;
		left: 6cqw;
		width: 29cqw;
		font: 400 7.200cqw/1.08 var(--font-display);
		letter-spacing: -0.02em;
	}
	/* « B.A-BA » ne se coupe pas à son trait d'union. */
	h3 span {
		white-space: nowrap;
	}
	img {
		position: absolute;
		right: 7cqw;
		bottom: 5cqw;
		width: 57cqw;
		height: 97cqw;
		object-fit: cover;
	}
	ul {
		position: absolute;
		left: 0;
		bottom: 5cqw;
		display: grid;
		gap: 3.500cqw;
		width: 44cqw;
		padding: 6cqw 4cqw 7cqw 6cqw;
		background: #000;
		color: #fff;
		font: 400 4.300cqw/1.2 var(--font-display);
	}
</style>
