<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import EveningFrame from '#lib/components/evening/EveningFrame.svelte';
	import QrScanner from '#lib/components/evening/QrScanner.svelte';
	import { demoCode, demoGuests, demoHost, demoName, demoWines } from '#lib/domain/demo-evening.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import { link } from '#lib/paths.ts';

	const toCode = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

	let code = $state(toCode(page.url.searchParams.get('code') ?? ''));
	let isUnknown = $state(false);
	let isOpening = $state(false);
	let scanner = $state<QrScanner>();
	const cells = $derived(Array.from({ length: 5 }, (_, index) => code[index] ?? ''));

	function type(input: HTMLInputElement) {
		code = toCode(input.value);
		input.value = code;
		isUnknown = false;
		if (code.length === 5) tryCode();
	}
	async function tryCode() {
		if (isOpening) return;
		if (code !== demoCode) {
			isUnknown = true;
			return;
		}
		isOpening = true;
		// Le temps de voir les lettres s'allumer.
		await new Promise((done) => setTimeout(done, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750));
		eveningState.start({
			role: 'guest', name: demoName, code: demoCode, host: demoHost, wines: demoWines, expected: demoGuests, startedAt: new Date().toISOString()
		});
		await goto(link('/soiree'), { replaceState: true });
	}
	function useDemo() {
		code = demoCode;
		isUnknown = false;
		tryCode();
	}
	$effect(() => {
		// Un code reçu par le lien du QR code s'essaie tout seul.
		if (page.url.searchParams.get('code') && code.length === 5) tryCode();
	});
</script>

<EveningFrame title="Rejoindre une soirée">
	<header><BrandTitle main="Rejoindre" sub="une soirée à l’aveugle" /></header>
	<form
		onsubmit={(event) => {
			event.preventDefault();
			tryCode();
		}}
	>
		<label class={['code', { wrong: isUnknown, open: isOpening }]}>
			<span class="visually-hidden">Code de la soirée</span>
			<input
				type="text"
				value={code}
				oninput={(event) => type(event.currentTarget)}
				autocomplete="off"
				autocapitalize="characters"
				spellcheck="false"
				enterkeyhint="go"
			/>
			<span class="cells" aria-hidden="true">
				{#each cells as letter, index (index)}
					<i class={{ next: index === code.length }} style:--order={index}>{#key letter}<b>{letter}</b>{/key}</i>
				{/each}
			</span>
		</label>
		{#if isUnknown}
			<p class="error" role="alert">Aucune soirée avec ce code. Vérifie-le auprès de l’hôte.</p>
		{:else}
			<p>Cinq lettres, à demander à la personne qui reçoit.</p>
		{/if}
	</form>
	<div class="other">
		<button class="scan" onclick={() => scanner?.open()}>Scanner le QR code</button>
		<button class="demo" onclick={useDemo}>Essayer la soirée de démonstration</button>
	</div>
</EveningFrame>
<QrScanner bind:this={scanner} onfound={useDemo} />

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 0 var(--gutter);
	}
	form {
		display: grid;
		gap: 18px;
		margin-block: auto;
		padding: 40px var(--gutter);
		text-align: center;
	}
	.code {
		position: relative;
		display: block;
	}
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		opacity: 0;
		font-size: 40px;
		cursor: pointer;
	}
	.cells {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 9px;
		padding-inline: 8px;
	}
	/* Cinq plaques inclinées, comme les bandeaux de la charte. */
	i {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 0.62;
		font-style: normal;
	}
	i::before {
		content: '';
		position: absolute;
		inset: 0;
		transform: skewX(-8deg);
		border-radius: 10px;
		background: var(--plate);
		transition: background var(--motion-base) calc(var(--order) * 70ms);
	}
	input:focus + .cells .next::before {
		background: #fff;
	}
	input:focus-visible + .cells {
		outline: 3px solid var(--color-terracotta);
		outline-offset: 10px;
		border-radius: 8px;
	}
	b {
		position: relative;
		font: 400 clamp(48px, 15vw, 68px)/1 var(--font-display);
		animation: drop 420ms var(--motion-spring);
	}
	.open i::before {
		background: var(--plate-on);
	}
	.open b {
		color: var(--on-plate);
		transition: color var(--motion-base) calc(var(--order) * 70ms);
	}
	.wrong .cells {
		animation: refuse 420ms;
	}
	p {
		font: italic 400 20px/1.2 var(--font-accent);
	}
	.error {
		font: 700 16px/1.3 var(--font-ui);
	}
	.other {
		display: grid;
		gap: 10px;
		padding: 0 var(--gutter) 42px;
	}
	.other button {
		min-height: 58px;
		border-radius: 999px;
		font-size: 17px;
		font-weight: 800;
	}
	.scan {
		background: var(--accent);
		color: var(--on-accent);
	}
	.demo {
		background: var(--quiet);
		color: var(--on-quiet);
	}
	@keyframes drop {
		from {
			transform: translateY(-34px);
			opacity: 0;
		}
	}
	@keyframes refuse {
		20%,
		60% {
			transform: translateX(-10px);
		}
		40%,
		80% {
			transform: translateX(10px);
		}
	}
</style>
