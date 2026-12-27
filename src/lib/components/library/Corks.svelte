<script lang="ts">
	import { corks } from '#lib/domain/library.ts';
	import Icon from '../Icon.svelte';
	import Steps from './Steps.svelte';

	/** Un bouchon à la fois : ses forces, puis sa faiblesse. */
	let index = $state(0);
	const cork = $derived(corks[index]);
</script>

<Steps label="Bouchon" options={corks.map(({ name }) => name)} value={index} onchange={(next) => (index = next)} />
{#key index}
	<ul aria-label="Bouchon : {cork.name}">
		{#each cork.pros as text (text)}<li><Icon name="check" size={28} />{text}</li>{/each}
		{#each cork.cons as text (text)}<li class="con"><Icon name="minus" size={28} />{text}</li>{/each}
	</ul>
{/key}

<style>
	ul {
		display: grid;
		gap: 20px;
		min-height: 250px;
		align-content: start;
		animation: turn var(--motion-base) var(--motion-ease-out);
	}
	li {
		display: grid;
		grid-template-columns: 28px 1fr;
		gap: 16px;
		font: 400 23px/1.22 var(--font-display);
		letter-spacing: -0.012em;
	}
	li :global(svg) {
		color: var(--accent);
	}
	.con {
		padding-top: 20px;
		border-top: 1px solid var(--rule);
		color: var(--text-soft);
	}
	@keyframes turn {
		from {
			opacity: 0;
			transform: translateX(18px);
		}
	}
</style>
