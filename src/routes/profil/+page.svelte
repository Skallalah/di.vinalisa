<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';
</script>

<svelte:head><title>Profil | Di.Vinalisa</title></svelte:head>

<header>
	<p class="wordmark">Di.Vinalisa</p>
	<BrandTitle main="Mon carnet" sub="de dégustation" />
</header>
<section>
	<p>Tes fiches, tes badges et tes soirées s’écriront ici, verre après verre.</p>
	<a href="/deguster">Noter un vin</a>
</section>

<style>
	header {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		/* L'invitation à noter reste visible, même avec le bandeau de reprise. */
		min-height: min(58svh, 100svh - var(--bottom-height) - 214px);
		padding: calc(26px + env(safe-area-inset-top)) var(--gutter) 30px;
		color: var(--color-paper);
		background:
			radial-gradient(70% 45% at 95% 12%, var(--color-terracotta), transparent),
			radial-gradient(60% 40% at 8% 45%, var(--color-brown), transparent),
			radial-gradient(45% 30% at 75% 62%, #a6a6a699, transparent), var(--color-wine);
	}
	.wordmark {
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.03em;
	}
	section {
		display: grid;
		justify-items: start;
		gap: 22px;
		padding: 30px var(--gutter);
	}
	section p {
		font: 400 23px/1.35 var(--font-display);
		text-wrap: pretty;
	}
	a {
		padding: 14px 24px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
	}
</style>
