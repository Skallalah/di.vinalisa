<script lang="ts">
	import type { BottleStyle, RegionGuide } from '#lib/domain/region-guide.ts';

	/** Un verre par type de vin, rempli à hauteur de sa part. */
	let { production }: { production: NonNullable<RegionGuide['production']> } = $props();

	const styles: Record<BottleStyle, { name: string; color: string }> = {
		red: { name: 'Rouge', color: 'var(--wine-fill, #651B1B)' },
		white: { name: 'Blanc', color: '#DCC56B' },
		rose: { name: 'Rosé', color: '#E3A19A' },
		sparkling: { name: 'Effervescent', color: '#EBDCA0' },
		sweet: { name: 'Liquoreux', color: '#CF9630' }
	};
	const uid = $props.id();
	const bowl = 'M10 4h28c1.700 17-3 29-14 29S8.300 21 10 4Z';
</script>

<ul aria-label="Ce que la région produit">
	{#each production as { style, percent, label }, index (style)}
		<li style:--delay="{index * 90}ms">
			<svg viewBox="0 0 48 62" aria-hidden="true">
				<clipPath id="{uid}-{style}"><path d={bowl} /></clipPath>
				<g clip-path="url(#{uid}-{style})">
					<rect x="6" y={33 - (percent / 100) * 29} width="36" height="30" style:fill={styles[style].color} />
					{#if style === 'sparkling'}
						<g fill="#fff"><circle cx="19" cy="24" r="1.100" /><circle cx="25" cy="18" r="1.300" /><circle cx="29" cy="25" r="1" /><circle cx="23" cy="29" r="1" /></g>
					{/if}
				</g>
				<path d="{bowl}M24 33v24M14 57.500h20" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round" />
			</svg>
			<b>{percent} %</b>
			<span>{label ?? styles[style].name}</span>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		justify-content: space-between;
		gap: 4px;
	}
	li {
		flex: 1 1 0;
		display: grid;
		justify-items: center;
		align-content: start;
		min-width: 0;
		text-align: center;
	}
	svg {
		width: min(100%, 62px);
	}
	rect {
		animation: pour var(--motion-reveal) var(--delay) var(--motion-ease-out) backwards;
	}
	b {
		margin-top: 8px;
		font: 400 23px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	span {
		margin-top: 4px;
		font-size: 12.500px;
		font-weight: 600;
		line-height: 1.2;
	}
	@keyframes pour {
		from {
			transform: translateY(32px);
		}
	}
</style>
