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
	import NoData from './NoData.svelte';

	/**
	 * Les cépages, partout dans l'app : une grappe, un grain par cépage. Gros quand il compte, en couleur quand je l'ai goûté.
	 */
	let {
		grapes,
		color = $bindable('red')
	}: { grapes: Record<WineColor, readonly BunchGrape[]>; color?: WineColor } = $props();

	const colors = [{ id: 'red', label: 'Raisins noirs' }, { id: 'white', label: 'Raisins blancs' }] as const;
	/** Une petite grappe pour choisir sa couleur : centre et taille de chaque grain, en pourcentage. */
	const tiny = [[24, 26], [50, 22], [76, 26], [37, 48], [63, 48], [50, 72]] as const;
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
	<div class="colors" role="group" aria-label="Couleur des raisins">
		{#each colors as { id, label } (id)}
			<button aria-pressed={color === id} aria-label={label} onclick={() => (color = id)}>
				<span aria-hidden="true">{#each tiny as [x, y], index (index)}<img src={link(`/berries/${id}-${(index % 3) + 1}.webp`)} alt="" style:left="{x}%" style:top="{y}%" />{/each}</span>
			</button>
		{/each}
	</div>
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
			<div class="none"><NoData /></div>
		{/if}
	</div>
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
	.colors {
		display: flex;
		justify-content: center;
		gap: 26px;
	}
	.colors button {
		position: relative;
		width: 72px;
		height: 76px;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	.colors button:active {
		scale: 0.92;
	}
	.colors button > span {
		position: absolute;
		inset: 0 6px 12px;
		opacity: 0.5;
		transition: opacity var(--motion-base);
	}
	.colors [aria-pressed='true'] > span {
		opacity: 1;
	}
	.colors img {
		position: absolute;
		width: 27px;
		max-width: none;
		translate: -50% -50%;
	}
	.colors button::after {
		content: '';
		position: absolute;
		inset: auto 14px 2px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	.colors [aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
	.none {
		display: grid;
		justify-content: center;
		padding-bottom: 30px;
	}
</style>
