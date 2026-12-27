<script lang="ts">
	/** Rappelle ce qui est en cours, pour y revenir d'un geste. */
	let { href, label, color }: { href: string; label: string; color: string } = $props();
</script>

<a {href}>
	<i style:background={color}></i>
	<span>{label}</span>
</a>

<style>
	a {
		position: fixed;
		inset: auto 0 calc(var(--tab-bar-height) + 34px);
		z-index: 9;
		isolation: isolate;
		width: fit-content;
		margin-inline: auto;
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 50px;
		padding: 8px 30px 8px 24px;
		color: #fff;
		font-weight: 800;
		font-size: 15px;
		animation: arrive var(--motion-slow) var(--motion-ease-out);
	}
	/* Un liseré blanc le détache aussi des pages noires. */
	a::before,
	a::after {
		content: '';
		position: absolute;
		z-index: -1;
		clip-path: polygon(13px 0, 100% 0, calc(100% - 13px) 100%, 0 100%);
	}
	a::before {
		inset: 0;
		background: #fff;
	}
	a::after {
		inset: 2px 3px;
		background: #000;
	}
	i {
		width: 26px;
		height: 30px;
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.45);
		clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
	}
	@keyframes arrive {
		from {
			transform: translateY(80px);
			opacity: 0;
		}
	}
</style>
