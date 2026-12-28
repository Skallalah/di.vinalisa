<script lang="ts">
	import { corks } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import Icon from '../Icon.svelte';
	import Infographic from './Infographic.svelte';

	/** L'infographie « Le bouchon » : quatre bouchons, ce qu'ils font bien, ce qu'ils font moins bien. */
</script>

<Infographic title="Quatre bouchons" sub="pour fermer une bouteille">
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
</Infographic>

<style>
	.corks {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 44px 22px;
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
		align-items: start;
		gap: 10px;
		padding-top: 12px;
		border-top: 1px solid var(--rule);
	}
	/* Le pour en bordeaux, le contre en brun : la carte n'a plus besoin de cases grises. */
	span {
		color: var(--color-wine);
	}
	div:last-child span {
		color: var(--color-brown);
	}
	div ul {
		display: grid;
		gap: 5px;
		padding-top: 3px;
		font-size: 15px;
		font-weight: 500;
		line-height: 1.24;
		hyphens: auto;
	}
</style>
