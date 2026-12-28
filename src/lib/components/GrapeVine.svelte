<script lang="ts" module>
	import type { WineColor } from '#lib/domain/wine.ts';

	export interface VineGrape {
		slug: string;
		name: string;
		/** Les vins où je l'ai goûté. */
		count: number;
		/** Son importance ici, de 0 à 1 : c'est la taille de la grappe. */
		weight?: number;
		/** Sous le nom : sa part, ou le nombre de vins. */
		detail?: string;
	}
</script>

<script lang="ts">
	import { climbVine, vineGrapes } from '#lib/domain/grape-vine.ts';
	import { link } from '#lib/paths.ts';
	import ColorSwitch from './ColorSwitch.svelte';
	import GrapeIcon from './GrapeIcon.svelte';
	import NoData from './NoData.svelte';

	/**
	 * Les cépages, partout dans l'app : un cep qui monte, une grappe par cépage, de part et d'autre.
	 * En couleur, ceux de `lit` : goûtés, ou dont la fiche est prête. Les autres restent gris.
	 */
	let {
		grapes,
		color = $bindable('red'),
		lit = ({ count }) => count > 0,
		describe = ({ count }) => (count ? `goûté dans ${count} vin${count > 1 ? 's' : ''}` : 'pas encore goûté')
	}: {
		grapes: Record<WineColor, readonly VineGrape[]>;
		color?: WineColor;
		lit?: (grape: VineGrape) => boolean;
		describe?: (grape: VineGrape) => string;
	} = $props();

	const uid = $props.id();
	let width = $state(373);
	/** Du cep au milieu d'une grappe. */
	const reach = $derived(width / 4 + 2);
	const shown = $derived(
		grapes[color].map((grape) => {
			const isLit = lit(grape);
			const size = grape.weight === undefined ? (isLit ? 150 : 92) : Math.round(88 + 82 * Math.sqrt(grape.weight));
			// Un nom long passe à la ligne : sa place est comptée.
			const lines = grape.name.length > 17 ? 2 : 1;
			return { ...grape, isLit, size, height: size + 10 + lines * 21 + (grape.detail ? 20 : 0) + 20 };
		})
	);
	const vine = $derived(climbVine(shown.map(({ height }) => height)));

	/** Le cep serpente un peu. À `y`, son centre. */
	const sway = (y: number) => Math.sin(y / 74) * 5 + Math.sin(y / 31) * 1.5;
	/** Fin en haut, épais au pied. */
	const cane = $derived.by(() => {
		const total = vine.height + 30;
		const steps = Array.from({ length: Math.ceil(total / 14) + 1 }, (_, index) => Math.min(total, index * 14));
		const girth = (y: number) => 2.2 + (y / total) * Math.min(7, total / 160) + Math.sin(y / 13) * 0.5 + 9 * Math.exp((y - total) / 9);
		const side = (sign: number) => steps.map((y) => `${(sway(y) + sign * girth(y)).toFixed(1)} ${(y - 26).toFixed(1)}`);
		return `M${side(-1).join('L')}L${side(1).toReversed().join('L')}z`;
	});
</script>

<div class="vine">
	<ColorSwitch bind:color />
	{#if shown.length}
		<div class="room" bind:clientWidth={width} style:height="{vine.height}px">
			<svg class="cane" viewBox="-30 -30 60 {vine.height + 34}" style:height="{vine.height + 34}px" aria-hidden="true">
				<defs>
					<linearGradient id="{uid}-wood" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#c09a68" /><stop offset=".5" stop-color="#94683f" /><stop offset="1" stop-color="#54371f" /></linearGradient>
				</defs>
				<path class="tendril" d="M0-24c-3-6 4-9 7-5s-3 8-6 4M1-10c9-3 14-11 21-9s4 9-1 8-3-6 1-6" />
				{#each vine.bunches as { side, top }, index (index)}
					{@render shoot(side === 'left' ? -1 : 1, top)}
				{/each}
				<path d={cane} fill="url(#{uid}-wood)" />
			</svg>
			<ul aria-label={color === 'red' ? 'Raisins noirs' : 'Raisins blancs'}>
				{#each shown as { slug, name, count, detail, isLit, size, ...grape }, index (slug)}
					<li class={vine.bunches[index].side} style:top="{vine.bunches[index].top}px">
						<a
							href={link(`/ressources/cepages/${slug}`)}
							class={{ grey: !isLit }}
							data-lit={isLit}
							data-tasted={count > 0}
							aria-label={[name, detail, describe({ ...grape, slug, name, count, detail })].filter(Boolean).join(', ')}
						>
							<span class="picture" style:height="{size}px">
								{#if vineGrapes.has(slug)}<img src={link(`/vines/${slug}.webp`)} alt="" loading="lazy" decoding="async" />
								{:else}<i><GrapeIcon {color} /></i>{/if}
							</span>
							<strong>{name}</strong>
							{#if detail}<span class="detail">{detail}</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{:else}
		<div class="none"><NoData /></div>
	{/if}
</div>

{#snippet shoot(sign: number, top: number)}
	<path class="shoot" d="M{sway(top + 62)} {top + 36}C{sign * 26} {top + 30} {sign * reach * 0.5} {top - 12} {sign * reach} {top + 12}" />
{/snippet}

<style>
	.room {
		position: relative;
		margin: 50px -12px 0;
	}
	.cane {
		position: absolute;
		top: -30px;
		left: 50%;
		width: 60px;
		translate: -50%;
		overflow: visible;
	}
	.shoot,
	.tendril {
		fill: none;
		stroke: #94683f;
		stroke-width: 3.4;
		stroke-linecap: round;
	}
	.tendril {
		stroke: #8f9450;
		stroke-width: 1.6;
	}
	li {
		position: absolute;
		left: 0;
		width: calc(50% - 12px);
	}
	.right {
		left: auto;
		right: 0;
	}
	a {
		display: grid;
		justify-items: center;
		text-align: center;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	a:active {
		scale: 0.95;
	}
	.picture {
		display: grid;
		justify-items: center;
		width: 100%;
		margin-bottom: 8px;
	}
	img {
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: contain;
		filter: drop-shadow(0 5px 7px rgb(30 10 5 / 0.28));
	}
	/* Sans planche connue, le dessin de l'app : on n'illustre pas un cépage par un autre. */
	i {
		align-self: center;
		width: 76px;
		height: 82px;
	}
	.grey :is(img, i) {
		filter: grayscale(1) contrast(0.82) brightness(1.12);
		opacity: 0.78;
	}
	strong {
		max-width: 100%;
		padding-inline: 4px;
		font: 400 20px/21px var(--font-display);
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.grey strong {
		font-size: 18px;
	}
	.detail {
		font-size: 14px;
		font-weight: 700;
		line-height: 20px;
		font-variant-numeric: tabular-nums;
	}
	.none {
		display: grid;
		justify-content: center;
		padding-block: 44px 30px;
	}
</style>
