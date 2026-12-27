<script lang="ts">
	import { corks } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import Icon from '../Icon.svelte';
	import InfographicCard from './InfographicCard.svelte';

	/** L'infographie « Le bouchon » : quatre bouchons, ce qu'ils font bien, ce qu'ils font moins bien. */
</script>

<InfographicCard title="Quatre bouchons">
	<ul class="corks">
		{#each corks as { name, drawing, pros, cons } (name)}
			<li>
				<h3>{name}</h3>
				<Drawing name={drawing} size={92} />
				{#each [{ icon: 'thumbUp', label: 'Pour', texts: pros }, { icon: 'thumbDown', label: 'Contre', texts: cons }] as const as { icon, label, texts } (label)}
					<div>
						<span role="img" aria-label={label}><Icon name={icon} size={26} /></span>
						<ul>{#each texts as text (text)}<li>{typeset(text)}</li>{/each}</ul>
					</div>
				{/each}
			</li>
		{/each}
	</ul>
</InfographicCard>

<style>
	.corks {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 34px 12px;
		margin-top: 26px;
	}
	.corks > li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
	}
	h3 {
		font-size: 21px;
		letter-spacing: -0.01em;
		text-transform: uppercase;
		color: var(--color-wine);
	}
	div {
		width: 100%;
		display: grid;
		grid-template-columns: 26px 1fr;
		align-items: center;
		gap: 6px;
	}
	div ul {
		display: grid;
		gap: 5px;
		align-self: stretch;
		align-content: center;
		padding: 9px 10px;
		background: #cfcbc7;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.24;
		hyphens: auto;
	}
</style>
