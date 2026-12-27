<script lang="ts">
	import type { Booklet } from '#lib/domain/booklets.ts';
	import { link } from '#lib/paths.ts';

	/** La couverture d'un carnet, composée comme l'original. Remplit son parent. */
	let { booklet }: { booklet: Booklet } = $props();
</script>

<div class="cover">
	<h2>Carnet de dégustation</h2>
	<p>{booklet.date}<i></i>N° {booklet.number}</p>
	<img src={link(booklet.photo ?? '/gazette/nature-morte.jpg')} alt="" />
	<ul>
		<li>Les régions des vins</li>
		<li>Les vins dégustés</li>
		<li>Où les retrouver</li>
	</ul>
</div>

<style>
	.cover {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 7cqw 0 0;
		overflow: hidden;
		background: #f3f2f1;
		color: #000;
	}
	h2 {
		padding-inline: 7cqw;
		font: 400 12.300cqw/1 var(--font-display);
		letter-spacing: -0.02em;
		text-align: right;
		text-transform: uppercase;
	}
	p {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 3cqw 7cqw;
		font-size: max(12px, 3.600cqw);
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	p i {
		width: 1px;
		height: 1.1em;
		background: currentColor;
	}
	img {
		flex: 1;
		width: 76%;
		min-height: 0;
		margin-left: 24%;
		object-fit: cover;
	}
	ul {
		position: absolute;
		left: 0;
		bottom: 0;
		display: grid;
		gap: 2.500cqw;
		width: 47%;
		padding: 7cqw 6cqw 8cqw;
		background: #000;
		color: #fff;
		font: 400 max(14px, 4.600cqw)/1.15 var(--font-display);
	}
</style>
