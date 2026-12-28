<script lang="ts">
	import { flatMood, universes, type Mood } from '#lib/design/universes.ts';
	import type { BottleStyle, RegionGuide } from '#lib/domain/region-guide.ts';
	import { computeRobeAppearance, type Robe, type RobeAppearance } from '#lib/domain/robe.ts';
	import WineGlass from '../WineGlass.svelte';

	/**
	 * Un vrai verre par type de vin, déjà rempli à hauteur de sa part : posé là, sans service ni geste.
	 * Sans part connue, chaque verre est servi pareil et ne porte que son nom.
	 * Dessiné sur blanc puis multiplié : la page claire se voit à travers, sans couture.
	 */
	type Pour = Omit<NonNullable<RegionGuide['production']>[number], 'percent'> & { percent?: number };
	let { production }: { production: readonly Pour[] } = $props();

	const robeOf = (hue: Robe['hue']): Robe => ({ hue, intensity: 4, clarity: 5, viscosity: 1 });
	/** Sur blanc, un vin pâle a besoin d'un peu plus de matière que dans la vraie vie. */
	const wine = (hue: Robe['hue'], look: Partial<RobeAppearance> = {}) => ({
		robe: robeOf(hue),
		appearance: { ...computeRobeAppearance(robeOf(hue)), ...look }
	});
	const styles: Record<BottleStyle, { name: string; robe: Robe; appearance: RobeAppearance }> = {
		red: { name: 'Rouge', ...wine('grenat') },
		white: { name: 'Blanc', ...wine('jaune-pale', { colorHex: '#ecd676', opacity: 0.72 }) },
		rose: { name: 'Rosé', ...wine('tuile', { colorHex: '#e79a8c', opacity: 0.6 }) },
		sparkling: { name: 'Effervescent', ...wine('argente', { colorHex: '#e9dd94', opacity: 0.66 }) },
		sweet: { name: 'Liquoreux', ...wine('ambre') }
	};
	/** Sous ce niveau, un vin pâle ne se verrait plus : le chiffre, lui, reste exact. */
	const level = (percent = 42) => Math.max(0.12, percent / 100);
	const outline = 'M10 4h28c1.700 17-3 29-14 29S8.300 21 10 4Z';
	const uid = $props.id();
	const white: Mood = flatMood({ ...universes.learn, palette: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'] });

	let width = $state(349);
	/** La paraison : assez grande pour lire le niveau, assez étroite pour que tous les verres tiennent côte à côte. */
	const bowl = $derived(Math.min(92, (width / production.length) * 0.84));
</script>

<ul aria-label="Ce que la région produit" bind:clientWidth={width}>
	{#each production as { style, percent, label } (style)}
		<li>
			<div class="glass" style:height="{bowl * 2.42}px">
				<WineGlass
					robe={styles[style].robe}
					appearance={styles[style].appearance}
					mood={white}
					framing={{ x: 0.5, y: 0.34, width: bowl }}
					fill={level(percent)}
					isInteractive={false}
				>
					{#snippet fallback()}
						<svg viewBox="0 0 48 62">
							<clipPath id="{uid}-{style}"><path d={outline} /></clipPath>
							<rect x="6" y={33 - level(percent) * 29} width="36" height="30" clip-path="url(#{uid}-{style})" fill={styles[style].appearance.colorHex} />
							<path d="{outline}M24 33v24M14 57.500h20" fill="none" stroke="currentColor" stroke-width="1.100" stroke-linecap="round" />
						</svg>
					{/snippet}
				</WineGlass>
			</div>
			{#if percent}<b>{percent} %</b>{/if}
			<span>{label ?? styles[style].name}</span>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		justify-content: center;
	}
	li {
		flex: 0 1 124px;
		display: grid;
		align-content: start;
		min-width: 0;
		text-align: center;
	}
	.glass {
		position: relative;
		/* Le studio du verre assourdit un peu le blanc : on le ramène au blanc pur, qui s'efface en multipliant. */
		filter: brightness(1.07);
		mix-blend-mode: multiply;
	}
	svg {
		width: 100%;
		height: 100%;
	}
	b,
	.glass + span {
		margin-top: 10px;
	}
	b {
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	span {
		margin-top: 4px;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.2;
	}
</style>
