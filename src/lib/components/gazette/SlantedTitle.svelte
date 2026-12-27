<script lang="ts">
	/** Le titre des carnets : des capitales à empattements sur un bandeau de lin incliné, la date dessous. */
	let { title, date }: { title: string; date: string } = $props();
</script>

<div><h1>{title}</h1><p>{date}</p></div>

<style>
	div {
		margin-inline: 10px;
		padding: 17px 34px 18px;
		background: #e4dcd2;
		color: #000;
		text-align: center;
		clip-path: polygon(26px 0, 100% 0, calc(100% - 26px) 100%, 0 100%);
	}
	h1 {
		font-size: clamp(27px, 8.200vw, 38px);
		letter-spacing: -0.03em;
		text-transform: uppercase;
		white-space: nowrap;
		font-variant-numeric: lining-nums;
	}
	p {
		margin-top: 4px;
		font-weight: 600;
	}
</style>
