<script lang="ts" module>
	const paths = {
		profile: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.6-3.9 3.6-6 7.500-6s6.900 2.100 7.500 6',
		resources: 'M12 6.200C10 4.600 7 4 3.500 4.500v14c3.500-.500 6.500.100 8.500 1.700 2-1.600 5-2.200 8.500-1.700v-14C17 4 14 4.600 12 6.200Zm0 0v14',
		regions: 'M12 21c4.500-4.300 7-7.800 7-11a7 7 0 1 0-14 0c0 3.200 2.500 6.700 7 11Zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
		collection: 'M9.500 3h5M10.200 3v5.200c0 1.300-2.700 2.200-2.700 4.800v7.200c0 .5.3.8.8.8h7.400c.5 0 .8-.3.8-.8V13c0-2.600-2.700-3.500-2.700-4.800V3M7.500 13.500h9M7.500 17.500h9',
		news: 'M4 5h13v14H6a2 2 0 0 1-2-2V5Zm13 4h3v8a2 2 0 0 1-2 2h-1M7.5 9h6M7.5 12.500h6M7.5 16h3.500',
		plus: 'M12 5v14M5 12h14',
		close: 'M6.500 6.500l11 11M17.500 6.500l-11 11',
		back: 'M14.500 5 7.500 12l7 7'
	} as const;
	export type IconName = keyof typeof paths;
</script>

<script lang="ts">
	let { name, size = 24 }: { name: IconName; size?: number } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"><path d={paths[name]} /></svg
>
