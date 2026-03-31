<script lang="ts">
	import Tooltip from './Tooltip.svelte';

	let {
		text = '',
		placement = 'top'
	}: {
		text?: string;
		placement?: 'top' | 'bottom' | 'left' | 'right';
	} = $props();
</script>

<Tooltip {text} {placement}>
	<span class="help-icon">
		<svg width="16" height="16" viewBox="0 0 20 20" fill="none">
			<circle cx="10" cy="10" r="5.375" stroke="currentColor" stroke-width="1.25" />
			<path
				d="M8.5 8.5C8.73 7.85 9.31 7.49 10 7.5C10.86 7.51 11.5 8.13 11.5 9C11.5 10.08 10 10.5 10 10.5V10.75"
				stroke="currentColor"
				stroke-width="1.25"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<circle cx="10" cy="12.625" r="0.625" fill="currentColor" />
		</svg>
	</span>
</Tooltip>

<style lang="scss">
	.help-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		opacity: 0.4;
		transition: opacity 0.15s ease;
		cursor: help;

		&:hover {
			opacity: 0.7;
		}
	}
</style>
