<script lang="ts">
	import type { WinemakingScene, WineStyle } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';

	/**
	 * La vinification vue en coupe : ce que deviennent les peaux, le jus et le gaz, étape par étape.
	 * Le trait est celui des infographies ; seule la matière est en couleur. Les objets restent en place d'une étape
	 * à l'autre quand c'est le même récipient : on voit le vin changer, pas l'image.
	 */
	let { scene, style }: { scene: WinemakingScene; style: WineStyle } = $props();

	const uid = $props.id();
	/** La peau, le jus tel qu'il coule, puis le vin. Le rosé vient de raisins noirs. */
	const matter: Record<WineStyle, { skin: string; juice: string; wine: string }> = {
		red: { skin: '#4A1022', juice: '#DDA79C', wine: '#651B1B' },
		white: { skin: '#B9B24F', juice: '#EADFA4', wine: '#E0CB74' },
		rose: { skin: '#4A1022', juice: '#F0D2C4', wine: '#E48F86' }
	};
	const { skin, juice, wine } = $derived(matter[style]);

	const inVat = $derived(['crush', 'macerate', 'steep', 'settle', 'ferment'].includes(scene));
	const hasSkins = $derived(['crush', 'macerate', 'steep'].includes(scene));
	const level = $derived(({ crush: 0.42, macerate: 0.76, steep: 0.62, settle: 0.7, ferment: 0.74 } as Record<string, number>)[scene] ?? 0);
	const liquid = $derived(scene === 'crush' || scene === 'settle' ? juice : wine);

	/** Des places fixes, tirées une fois pour toutes. */
	const spread = (count: number, seed: number) =>
		Array.from({ length: count }, (_, index) => ({ x: (index * 0.7549 + seed) % 1, y: (index * 0.5698 + seed * 1.700) % 1, turn: (index * 67) % 180 }));
	const skins = spread(42, 0.13);
	const bits = spread(20, 0.41);
	const bubbles = spread(9, 0.27);
	const falling = spread(8, 0.55);
	const pressed = spread(30, 0.2);
	/** Où sont les grains sur le dessin du panier. */
	const clumps = [152, 306].flatMap((middle) => [1, 2, 3, 4, 3].flatMap((count, row) => Array.from({ length: count }, (_, at) => ({ x: middle + (at - (count - 1) / 2) * 32, y: 32 + row * 27 }))));
	const wave = `M0 0${'q14-5 28 0t28 0'.repeat(8)}V190H0Z`;
</script>

<div class={['cutaway', scene]} style:--skin={skin} style:--juice={juice} style:--wine={wine} style:--speck={style === 'red' ? '#d9a9a0' : '#7d6248'} aria-hidden="true">
	<svg viewBox="0 0 360 270">
		<defs>
			<clipPath id="{uid}-vat"><path d="M100 62H260V226q0 12-12 12H112q-12 0-12-12Z" /></clipPath>
			<clipPath id="{uid}-cage"><path d="M118 86H242V196H118Z" /></clipPath>
			<clipPath id="{uid}-cask"><circle cx="142" cy="146" r="80" /></clipPath>
			<clipPath id="{uid}-top"><path d="M112 58H248V146H112Z" /></clipPath>
			<clipPath id="{uid}-low"><path d="M112 146H248V214q0 12-12 12H124q-12 0-12-12Z" /></clipPath>
			<clipPath id="{uid}-tub"><path d="M40 206H100V246H40ZM150 220H210V252H150Z" /></clipPath>
			<clipPath id="{uid}-row">
				{#each { length: 4 }, at (at)}<path transform="translate({72 + at * 49} 4) scale(.62)" d="M42 40V92C42 140 5 165 5 235V404Q5 414 16 414H88Q98 414 98 404V235C98 165 72 140 72 92V40Z" />{/each}
			</clipPath>
		</defs>

		<!-- Le panier de l'infographie, ses grains à la couleur du raisin. -->
		<g class={['set', { shown: scene === 'harvest' }]}>
			{#each falling as { x, y }, index (index)}<circle class="grape pick" cx={134 + x * 92} cy={34 + y * 20} r="7.500" style:--late="{index * -0.45}s" />{/each}
			{#each clumps as { x, y }, index (index)}<circle class="berry" cx={74 + x * 0.505} cy={62 + y * 0.505} r="8.500" />{/each}
			<image href={link('/drawings/panier.webp')} x="74" y="62" width="212" height="182" />
		</g>

		<!-- La cuve : foulage, cuvaison, débourbage, fermentation. -->
		<g class={['set', { shown: inVat }]}>
			<g clip-path="url(#{uid}-vat)">
				<g class="liquid" style:translate="0 {238 - level * 176}px" style:fill={liquid}><path class="wave" d={wave} /></g>
				{#if scene === 'settle'}
					{#each bits as { x, y }, index (index)}<circle class="sink" cx={108 + x * 144} cy="0" r={1.600 + (index % 3)} style:--from="{122 + y * 70}px" style:--to="{228 - (index % 4) * 3.500}px" style:--late="{index * -0.4}s" />{/each}
				{/if}
				{#each skins as { x, y, turn }, index (index)}
					<!-- Au foulage, les peaux se mêlent au jus. En cuvaison, elles montent. -->
					<ellipse
						class={['skin', { gone: !hasSkins }]}
						rx="8"
						ry="5"
						style:translate="{108 + x * 144}px {scene === 'macerate' ? 103 + y * 27 : 238 - level * 176 + 12 + y * (level * 176 - 24)}px"
						style:rotate="{turn}deg"
					/>
				{/each}
				{#if scene === 'macerate' || scene === 'ferment' || scene === 'steep'}
					{#each bubbles as { x }, index (index)}
						{#if scene !== 'steep'}<circle class="bubble" cx={114 + x * 132} cy="232" r={2 + (index % 3) * 1.200} style:--late="{index * -0.47}s" style:stroke={style === 'red' ? '#fff' : '#7a5a3a'} />{/if}
					{/each}
				{/if}
				{#if scene === 'macerate'}<g class="plunger"><path d="M180-60V104" /><path class="solid" d="M146 104h68v7h-68z" /></g>{/if}
			</g>
			<path d="M100 56V226q0 12 12 12H248q12 0 12-12V56M94 56h12M254 56h12M118 238v18M242 238v18" />
			{#if scene === 'crush'}
				{#each falling as { x }, index (index)}<circle class="grape" cx={164 + x * 32} cy="0" r="7" style:--late="{index * -0.27}s" />{/each}
				{#each [156, 204] as cx, side (cx)}
					<g class="roller" style:transform-origin="{cx}px 42px" style:animation-direction={side ? 'reverse' : 'normal'}>
						<circle class="paper" {cx} cy="42" r="21" />
						{#each [0, 45, 90, 135] as angle (angle)}<path transform="rotate({angle} {cx} 42)" d="M{cx - 21} 42h42" />{/each}
					</g>
				{/each}
				{#each [170, 180, 190] as cx, index (cx)}<path class="drip" d="M{cx} 66q-4 7 0 9t0-9" style:--late="{index * -0.4}s" />{/each}
				{@render label('peaux et jus', 268, 196, 246, 190)}
			{:else if scene === 'macerate'}
				{@render gas(210)}
				{@render label('peaux', 270, 124, 248, 120)}
				{@render label('jus', 270, 186, 248, 180)}
			{:else if scene === 'steep'}
				<path class="solid" d="M100 204H74v-6H66v18h34" />
				<path class="pour" d="M70 216V256" />
				{@render label('peaux et jus', 268, 170, 246, 164)}
				<text x="14" y="190">jus rosé</text>
			{:else if scene === 'settle'}
				<path d="M290 84a9 9 0 0 1 18 0V190a15 15 0 1 1-18 0ZM299 202V146" /><circle class="cold" cx="299" cy="202" r="8" /><path class="cold line" d="M299 202V158" />
				<text x="299" y="62" text-anchor="middle">5 à 10 °C</text>
				<text x="299" y="246" text-anchor="middle">12 à 24 h</text>
				{@render label('bourbes', 24, 222, 112, 226, true)}
			{:else if scene === 'ferment'}
				{@render gas(180)}
				{@render label('levures', 24, 150, 116, 154, true)}
				<text x="24" y="168">et sucres</text>
			{/if}
		</g>

		<!-- Le pressoir. Pour le rouge, le vin de goutte a déjà coulé, à part. -->
		<g class={['set', { shown: scene === 'press' }]}>
			<g clip-path="url(#{uid}-cage)">
				<g class="cake">{#each pressed as { x, y, turn }, index (index)}<ellipse class="skin" rx="9" ry={style === 'white' ? 8.500 : 6} transform="translate({124 + x * 112} {112 + y * 80}) rotate({turn})" />{/each}</g>
			</g>
			<path d="M118 86V196M242 86V196" />
			{#each { length: 6 }, at (at)}<path class="slat" d="M{135.700 + at * 17.700} 86V196" />{/each}
			<path d="M112 100H248M112 182H248" />
			<path d="M96 24V204M264 24V204M88 24H272" />
			<g class="screw"><path d="M180-20V88M152-6h56" /><path class="solid" d="M122 88h116v10H122z" /></g>
			<path class="paper" d="M92 196H268l-10 12H102Z" />
			<g clip-path="url(#{uid}-tub)">
				<rect class="fill" x="150" y="220" width="60" height="32" style:fill={style === 'red' ? wine : style === 'rose' ? wine : juice} />
				{#if style === 'red'}<rect x="40" y="212" width="60" height="40" fill={wine} />{/if}
			</g>
			{#each [172, 180, 188] as cx, index (cx)}<path class="drip press-drip" d="M{cx} 206q-4 7 0 9t0-9" style:--late="{index * -0.4}s" style:fill={style === 'white' ? '#cdb95a' : wine} />{/each}
			<path d="M148 220V248q0 6 6 6h52q6 0 6-6V220" />
			{#if style === 'red'}
				<path d="M38 204V242q0 6 6 6H94q6 0 6-6V204" />
				<text x="69" y="266" text-anchor="middle">vin de goutte</text>
				<text x="220" y="246">vin de presse</text>
				{@render label('marc', 284, 146, 244, 142)}
			{:else}
				<text x="220" y="246">jus</text>
				{@render label(style === 'white' ? 'grappes' : 'peaux', 284, 146, 244, 142)}
				{#if style === 'white'}<text x="284" y="164">entières</text>{/if}
			{/if}
		</g>

		<!-- L'élevage, puis le soutirage : le vin change de fût, le dépôt reste. -->
		<g class={['set', { shown: scene === 'age' }]}>
			<g clip-path="url(#{uid}-cask)">
				<rect x="50" y="86" width="180" height="150" fill={wine} />
				<ellipse class="lees" cx="142" cy="230" rx="62" ry="18" />
				{#each bubbles.slice(0, 4) as { x }, index (index)}<circle class="bubble slow" cx={96 + x * 92} cy="206" r="2.4" style:--late="{index * -1.300}s" style:stroke={style === 'red' ? '#fff' : '#7a5a3a'} />{/each}
			</g>
			<circle cx="142" cy="146" r="80" /><circle cx="142" cy="146" r="92" />
			<path d="M74 236l-18 20H228l-18-20" />
			<path d="M142 54V40H292V150" /><path class="pour" d="M142 54V40H292V176" />
			<g><rect class="fill" x="260" y="176" width="64" height="66" fill={wine} /><path d="M258 168V236q0 8 8 8h52q8 0 8-8V168" /></g>
			{@render label('dépôt', 14, 214, 100, 218, true)}
			<text x="217" y="28" text-anchor="middle">soutirage</text>
		</g>

		<!-- Collage et filtration : trouble au-dessus, limpide dessous. -->
		<g class={['set', { shown: scene === 'filter' }]}>
			<g clip-path="url(#{uid}-top)"><rect x="112" y="76" width="136" height="80" fill={wine} opacity=".72" />
				{#each bits as { x, y }, index (index)}<circle class="stop" cx={118 + x * 124} cy="0" r={2 + (index % 3)} style:--from="{84 + y * 24}px" style:--to="{142 - (index % 3) * 4}px" style:--late="{index * -0.35}s" />{/each}
			</g>
			<rect class="clear" x="112" y="150" width="136" height="76" fill={wine} clip-path="url(#{uid}-low)" />
			<path d="M112 50V214q0 12 12 12H236q12 0 12-12V50M126 226v24M234 226v24" />
			<path class="mesh" d="M112 149H248" /><path d="M112 144H248M112 154H248" />
			<path class="solid" d="M248 202h24v-6h8v18H248" /><path class="pour" d="M276 214V252" />
			{@render label('particules', 20, 128, 116, 132, true)}
			{@render label('support', 268, 142, 250, 149)}
		</g>

		<!-- La mise en bouteille : les quatre bouteilles de l'infographie se remplissent. -->
		<g class={['set', { shown: scene === 'bottle' }]}>
			<g clip-path="url(#{uid}-row)"><rect class="rise" x="60" y="52" width="240" height="212" fill={wine} /></g>
			<image href={link('/drawings/bouteilles.webp')} x="72" y="4" width="217" height="260" />
		</g>
	</svg>
</div>

{#snippet label(text: string, x: number, y: number, toX: number, toY: number, isLeft = false)}
	<text {x} {y}>{text}</text>
	<path class="lead" d="M{isLeft ? x + text.length * 7.600 : x - 4} {y - 5}L{toX} {toY - 4}" />
{/snippet}
{#snippet gas(x: number)}
	<path class="gas" d="M{x} 50V22M{x - 5} 29l5-7 5 7" />
	<text x={x + 12} y="32">gaz carbonique</text>
{/snippet}

<style>
	.cutaway {
		position: relative;
		width: 100%;
		height: 100%;
		color: var(--color-ink);
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.set {
		opacity: 0;
		visibility: hidden;
		transition:
			opacity var(--motion-slow),
			visibility var(--motion-slow);
	}
	.shown {
		opacity: 1;
		visibility: visible;
	}
	text {
		fill: currentColor;
		stroke: none;
		font: italic 400 16px/1 var(--font-accent);
	}
	.lead {
		stroke-width: 1;
		opacity: 0.55;
	}
	.liquid {
		stroke: none;
		transition:
			translate 1.200s var(--motion-ease-out),
			fill 1.800s;
	}
	.wave {
		animation: drift 5s linear infinite;
	}
	rect {
		stroke: none;
	}
	.skin,
	.grape,
	.berry {
		fill: var(--skin);
		stroke: rgb(255 255 255 / 0.35);
		stroke-width: 0.8;
	}
	.skin {
		transition:
			translate 1.300s var(--motion-ease-out),
			opacity var(--motion-slow);
	}
	.gone {
		opacity: 0;
	}
	.solid {
		fill: #cdbfb2;
	}
	.paper {
		fill: #f8f4ef;
	}
	.slat {
		stroke-width: 1.400;
	}
	.drip {
		fill: var(--juice);
		stroke: none;
	}
	.sink,
	.stop {
		fill: var(--speck);
		stroke: none;
	}
	.lees {
		fill: var(--speck);
		stroke: none;
		opacity: 0.7;
	}
	.cold {
		fill: #6f8fa3;
		stroke: none;
	}
	.cold.line {
		fill: none;
		stroke: #6f8fa3;
		stroke-width: 6;
	}
	.bubble {
		stroke-width: 1.300;
		opacity: 0;
		animation: bubble 3.600s var(--late) linear infinite;
	}
	.slow {
		animation-duration: 6s;
	}
	.gas {
		animation: breathe 2.400s ease-in-out infinite;
	}
	.pour {
		stroke: var(--wine);
		stroke-width: 5;
		stroke-dasharray: 9 7;
		animation: pour 0.9s linear infinite;
	}
	.mesh {
		stroke-width: 6;
		stroke-dasharray: 1 7;
	}
	/* Une bouteille, un bac : ils se remplissent en arrivant sur l'étape. */
	.fill,
	.rise {
		transform-box: fill-box;
		transform-origin: bottom;
		scale: 1 0;
	}
	.shown .fill {
		scale: 1 0.8;
	}
	.shown .rise {
		scale: 1;
	}
	.shown :is(.fill, .rise) {
		transition: scale 3s 200ms var(--motion-ease-out);
	}
	.shown .roller {
		animation: turn 5s linear infinite;
	}
	.shown .plunger {
		animation: plunge 4.500s ease-in-out infinite;
	}
	.shown .screw {
		animation: press 5s ease-in-out infinite alternate;
	}
	.shown .cake {
		transform-origin: 180px 196px;
		animation: squash 5s ease-in-out infinite alternate;
	}
	.shown .pick {
		--drop: 34px;
	}
	.shown .grape {
		animation: fall 2.200s var(--late) ease-in infinite;
	}
	.shown .drip {
		animation: drip 1.200s var(--late) ease-in infinite;
	}
	.shown .press-drip {
		--drop: 26px;
	}
	.sink,
	.stop {
		translate: 0 var(--to);
	}
	.shown :is(.sink, .stop) {
		animation: sink 8s var(--late) ease-in-out infinite;
	}
	/* Rien ne bouge derrière une scène qu'on ne voit pas. */
	.set:not(.shown) * {
		animation: none;
	}
	@keyframes drift {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-56px);
		}
	}
	@keyframes bubble {
		15% {
			opacity: 0.85;
		}
		85% {
			opacity: 0.6;
		}
		to {
			opacity: 0;
			translate: 0 -124px;
		}
	}
	@keyframes breathe {
		50% {
			translate: 0 -5px;
		}
	}
	@keyframes pour {
		to {
			stroke-dashoffset: -16;
		}
	}
	@keyframes turn {
		to {
			rotate: 360deg;
		}
	}
	@keyframes plunge {
		0%,
		25%,
		100% {
			translate: 0 -34px;
		}
		60% {
			translate: 0 34px;
		}
	}
	@keyframes press {
		from {
			translate: 0;
		}
		to {
			translate: 0 40px;
		}
	}
	@keyframes squash {
		from {
			transform: scaleY(1);
		}
		to {
			transform: scaleY(0.68);
		}
	}
	@keyframes fall {
		from {
			translate: 0 -14px;
			opacity: 0;
		}
		25% {
			opacity: 1;
		}
		80% {
			translate: 0 30px;
			opacity: 1;
		}
		81%,
		to {
			opacity: 0;
		}
	}
	@keyframes drip {
		from {
			translate: 0;
			opacity: 1;
		}
		to {
			translate: 0 var(--drop, 84px);
			opacity: 0.7;
		}
	}
	@keyframes sink {
		0% {
			translate: 0 var(--from);
			opacity: 0;
		}
		12% {
			opacity: 1;
		}
		60%,
		94% {
			translate: 0 var(--to);
			opacity: 1;
		}
		100% {
			translate: 0 var(--to);
			opacity: 0;
		}
	}
</style>
