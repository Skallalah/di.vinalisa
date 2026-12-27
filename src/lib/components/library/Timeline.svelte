<script lang="ts">
	import { vineyardDates } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
</script>

<ol>
	{#each vineyardDates as { period, title, text } (period)}
		<li><span>{typeset(period)}</span><h2>{title}</h2><p>{typeset(text)}</p></li>
	{/each}
</ol>

<style>
	ol {
		border-left: 1.500px solid var(--rule);
	}
	li {
		position: relative;
		padding: 0 0 34px 24px;
	}
	li:last-child {
		padding-bottom: 0;
	}
	li::before {
		content: '';
		position: absolute;
		top: 5px;
		left: -7px;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 0 4px var(--solid);
	}
	span {
		font-weight: 700;
		color: var(--text-soft);
	}
	h2 {
		margin-block: 2px 6px;
		font-size: 28px;
		letter-spacing: -0.025em;
	}
</style>
