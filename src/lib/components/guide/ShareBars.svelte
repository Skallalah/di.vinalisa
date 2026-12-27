<script lang="ts">
	import type { Share } from '#lib/domain/region-guide.ts';

	/** Des parts d'un tout, une ligne par part, avec son nom et sa valeur. */
	let {
		shares,
		label,
		colorOf = () => 'var(--accent)',
		hrefOf = () => undefined
	}: { shares: readonly Share[]; label: string; colorOf?: (name: string) => string; hrefOf?: (name: string) => string | undefined } = $props();

	const largest = $derived(Math.max(...shares.map(({ percent }) => percent)));
</script>

<ul aria-label={label}>
	{#each shares as { name, percent }, index (name)}
		<li style:--delay="{index * 60}ms">
			<svelte:element this={hrefOf(name) ? 'a' : 'span'} class="name" href={hrefOf(name)}>{name}</svelte:element>
			<b>{percent} %</b>
			<i style:width="{(percent / largest) * 100}%" style:background={colorOf(name)}></i>
		</li>
	{/each}
</ul>

<style>
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		padding-bottom: 9px;
	}
	.name {
		display: flex;
		align-items: center;
		min-height: 38px;
		font: 400 20px/1.1 var(--font-display);
		letter-spacing: -0.01em;
	}
	a.name {
		text-decoration: underline 1px;
		text-decoration-color: var(--rule);
		text-underline-offset: 5px;
	}
	b {
		font-weight: 700;
	}
	i {
		grid-column: 1 / -1;
		height: 5px;
		border-radius: 0 3px 3px 0;
		transform-origin: 0 50%;
		animation: fill var(--motion-slow) var(--delay) var(--motion-ease-out) backwards;
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
</style>
