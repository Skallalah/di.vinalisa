<script lang="ts">
	import type { Snippet } from 'svelte';
	import { meId, type Participant } from '#lib/domain/evening.ts';
	import Avatar from '../Avatar.svelte';

	/** La table en perspective, et les gens autour. `children` se tient au milieu. Un anneau d'or entoure celles et ceux qui ont fini. */
	let {
		participants,
		seatCount = participants.length,
		done,
		children
	}: { participants: readonly Participant[]; /** Couverts dressés : chacun garde sa place quand les autres arrivent. */ seatCount?: number; done?: ReadonlySet<string>; children?: Snippet } = $props();

	const seats = $derived(
		participants.map((participant, index) => {
			// Ma place est devant. L'hôte, debout, voit la table sans personne devant ni derrière la bouteille.
			const step = (Math.PI * 2) / seatCount;
			const angle = Math.PI / 2 + (index + (participants[0].id === meId ? 0 : 0.5)) * step;
			return { ...participant, x: 50 + Math.cos(angle) * 41, y: 60 + Math.sin(angle) * 29 };
		})
	);
</script>

<div class="table">
	<div class="cloth"></div>
	<div class="centre">{@render children?.()}</div>
	<ul aria-label="Autour de la table">
		{#each seats as { id, name, x, y } (id)}
			<li class={{ done: done?.has(id), thinking: done && !done.has(id) }} style:left="{x}%" style:top="{y}%">
				<span class="seat"><Avatar {name} size={56} /></span>
				<strong>{name}</strong>
				{#if done}<span class="visually-hidden">{done.has(id) ? 'a fini' : 'déguste encore'}</span>{/if}
			</li>
		{/each}
	</ul>
</div>

<style>
	.table {
		position: relative;
		width: min(100%, 47svh);
		aspect-ratio: 1;
		margin-inline: auto;
	}
	/* Une nappe claire : les prénoms et la bouteille s'y détachent. */
	.cloth {
		position: absolute;
		inset: 40% 9% 21%;
		border-radius: 50%;
		background:
			radial-gradient(closest-side at 50% 44%, #fff, transparent),
			radial-gradient(farthest-side at 42% 30%, #fffaf6, #ecd9cf);
		box-shadow:
			0 24px 50px -10px var(--shade),
			inset 0 0 0 1px rgb(101 27 27 / 0.12);
	}
	.centre {
		position: absolute;
		inset: 0 24% 30%;
		display: grid;
		place-items: end center;
		text-align: center;
	}
	li {
		position: absolute;
		display: grid;
		justify-items: center;
		gap: 5px;
		translate: -50% -50%;
		font-size: 13px;
		white-space: nowrap;
		animation: sit 620ms var(--motion-spring);
	}
	.seat {
		position: relative;
		display: grid;
		border-radius: 50%;
	}
	.seat::after {
		content: '';
		position: absolute;
		inset: -6px;
		border-radius: 50%;
		border: 3px solid var(--mark);
		scale: 1.5;
		opacity: 0;
		transition:
			scale var(--motion-base) var(--motion-spring),
			opacity var(--motion-base);
	}
	.done .seat::after {
		scale: 1;
		opacity: 1;
	}
	.thinking .seat {
		animation: breathe 1.8s ease-in-out infinite alternate;
	}
	@keyframes sit {
		from {
			scale: 0;
			opacity: 0;
		}
	}
	@keyframes breathe {
		to {
			opacity: 0.5;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li,
		.thinking .seat {
			animation: none;
		}
	}
</style>
