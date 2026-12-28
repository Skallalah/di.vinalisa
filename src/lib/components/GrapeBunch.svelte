<script lang="ts" module>
	import type { WineColor } from '#lib/domain/wine.ts';

	export interface BunchGrape {
		slug: string;
		name: string;
		/** Les vins où je l'ai goûté. Zéro : le grain reste sans couleur. */
		count: number;
		/** Son importance ici, de 0 à 1 : c'est la taille du grain. */
		weight?: number;
		/** Sous le nom : sa part, ou le nombre de vins. */
		detail?: string;
	}
</script>

<script lang="ts">
	import { berryRadius, packBunch } from '#lib/domain/grape-bunch.ts';
	import { link } from '#lib/paths.ts';
	import Steps from './library/Steps.svelte';

	/**
	 * Les cépages, partout dans l'app : une grappe, un grain par cépage. Gros quand il compte, en couleur quand je l'ai goûté.
	 * `sizeMeaning` : ce que dit la taille ici.
	 */
	let {
		grapes,
		color = $bindable('red'),
		sizeMeaning
	}: { grapes: Record<WineColor, readonly BunchGrape[]>; color?: WineColor; sizeMeaning?: string } = $props();

	const colors = ['red', 'white'] as const;
	const uid = $props.id();
	let width = $state(365);
	const shown = $derived(grapes[color]);
	/** Le plus long mot tient toujours dans le grain, sans descendre sous douze points. */
	const letters = (name: string) => Math.max(6, ...name.split(/[\s-]/).map((word) => word.length));
	const bunch = $derived.by(() => {
		const [smallest, largest] = shown.length > 14 ? [35, 56] : [38, 66];
		return packBunch(
			shown.map((item) => ({ item, radius: Math.min(width / 2, Math.max(item.weight === undefined ? 47 : berryRadius(item.weight, smallest, largest), letters(item.name) * 3.95)) })),
			width
		);
	});
	const describe = ({ name, count, detail }: BunchGrape) => [name, detail, count ? `goûté dans ${count} vin${count > 1 ? 's' : ''}` : 'pas encore goûté'].filter(Boolean).join(', ');
	const breakable = (name: string) => name.replaceAll('-', '-\u200b');
</script>

<div class="grapes">
	<Steps label="Couleur des raisins" options={['Raisins noirs', 'Raisins blancs']} value={colors.indexOf(color)} onchange={(index) => (color = colors[index])} />
	<div class="room" bind:clientWidth={width}>
		{#if shown.length}
			<svg class="stem" viewBox="0 0 80 46" aria-hidden="true"><defs><linearGradient id="{uid}-wood" x1="0" x2="1" y2=".35"><stop stop-color="#b39a6b" /><stop offset=".45" stop-color="#84683f" /><stop offset="1" stop-color="#4a3820" /></linearGradient></defs><path fill="url(#{uid}-wood)" d="M37 46C38 30 34 20 25 9c-1-2 5-6 7-4 8 9 12 22 11 41ZM41 25c7-5 14-6 24-5 2 0 2 3 0 3-9 0-15 2-22 7Z" /></svg>
			<ul aria-label={color === 'red' ? 'Raisins noirs' : 'Raisins blancs'} style:height="{bunch.height}px">
				{#each bunch.berries as { item, x, y, radius }, index (item.slug)}
					<li style:left="{x}px" style:top="{y}px" style:width="{radius * 2}px" style:z-index={shown.length - index}>
						<a
							href={link(`/ressources/cepages/${item.slug}`)}
							class={{ [color]: item.count, pale: !item.count }}
							data-tasted={item.count > 0}
							aria-label={describe(item)}
							style:font-size="{Math.min(15.5, (radius * 1.72) / (letters(item.name) * 0.57))}px"
						>
							<img src={link(`/berries/${item.count ? color : 'pale'}-${(index % 3) + 1}.webp`)} alt="" decoding="async" />
							<strong>{breakable(item.name)}</strong>
							{#if item.detail}<span>{item.detail}</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="none">Pas de raisin {color === 'red' ? 'noir' : 'blanc'} ici</p>
		{/if}
	</div>
	{#if shown.length}
		<p class="legend">
			<span><img src={link(`/berries/${color}-1.webp`)} alt="" />Goûté</span>
			<span><img src={link('/berries/pale-1.webp')} alt="" />À découvrir</span>
			{#if sizeMeaning}<em>{sizeMeaning}</em>{/if}
		</p>
	{/if}
</div>

<style>
	.room {
		position: relative;
		margin: 44px -14px 0;
	}
	.stem {
		position: absolute;
		left: 50%;
		bottom: calc(100% - 13px);
		width: 72px;
		translate: -46%;
		filter: drop-shadow(0 2px 2px rgb(40 20 10 / 0.3));
	}
	ul {
		position: relative;
	}
	li {
		position: absolute;
		aspect-ratio: 1;
		translate: -50% -50%;
	}
	a {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		height: 100%;
		border-radius: 50%;
		font-weight: 750;
		line-height: 1.04;
		text-align: center;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	a:active {
		scale: 0.94;
	}
	/* L'image porte aussi l'ombre du grain : elle dépasse de son bord. */
	a img {
		position: absolute;
		inset: -6.8%;
		width: 113.6%;
		max-width: none;
		height: 113.6%;
	}
	strong,
	a span {
		position: relative;
		font-weight: inherit;
	}
	/* Plus bas que le reflet. */
	strong {
		max-width: 88%;
		padding-top: 0.5em;
	}
	a span {
		margin-top: 3px;
		font-size: 0.92em;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.red {
		color: #fff;
		text-shadow: 0 1px 3px rgb(35 0 12 / 0.75);
	}
	.white {
		color: #2b2806;
	}
	.pale {
		color: #5a4a41;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 4px 18px;
		margin-top: 22px;
		font-size: 13.5px;
		font-weight: 650;
	}
	.legend span {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.legend img {
		width: 26px;
	}
	em {
		flex-basis: 100%;
		text-align: center;
		font: italic 400 16px/1.25 var(--font-accent);
		color: var(--text-soft);
	}
	.none {
		padding-bottom: 30px;
		text-align: center;
		color: var(--text-soft);
	}
</style>
