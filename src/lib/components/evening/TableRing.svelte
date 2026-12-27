<script lang="ts">
	import type { Snippet } from 'svelte';
	import { meId, type Participant } from '#lib/domain/evening.ts';
	import Avatar from '../Avatar.svelte';

	/** La table vue de trois quarts, et les gens autour. `children` se tient au milieu. Une coche et un nom plus gras marquent celles et ceux qui ont fini. */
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
			return { ...participant, x: 50 + Math.cos(angle) * 40, y: 60 + Math.sin(angle) * 30 };
		})
	);
</script>

<div class="table">
	<div class="cloth"></div>
	<div class="centre">{@render children?.()}</div>
	<ul aria-label="Autour de la table">
		{#each seats as { id, name, x, y } (id)}
			<li class={{ done: done?.has(id), thinking: done && !done.has(id) }} style:left="{x}%" style:top="{y}%">
				<span class="seat"><Avatar {name} size={50} /></span>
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
	/* La table : un grand parallélogramme posé à plat, d'un seul aplat. */
	.cloth {
		position: absolute;
		inset: 46% 0 16%;
		background: #23211f;
		clip-path: polygon(20% 0, 100% 0, 80% 100%, 0 100%);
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
		gap: 4px;
		translate: -50% -50%;
		font-size: 13px;
		white-space: nowrap;
		animation: sit 620ms var(--motion-spring);
	}
	.seat {
		position: relative;
		display: grid;
	}
	/* La coche, dessinée : « fini » se lit sans la couleur. */
	.done .seat::after {
		content: '';
		position: absolute;
		top: -9px;
		right: -8px;
		width: 16px;
		height: 9px;
		border: solid #fff;
		border-width: 0 0 3px 3px;
		rotate: -45deg;
	}
	.done strong {
		font-weight: 800;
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
</style>
