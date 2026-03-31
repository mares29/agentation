<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		text = '',
		placement = 'top',
		delay = 500,
		enabled = true,
		children
	}: {
		text?: string;
		placement?: 'top' | 'bottom' | 'left' | 'right';
		delay?: number;
		enabled?: boolean;
		children: Snippet;
	} = $props();

	let showTimeout: ReturnType<typeof setTimeout> | null = null;
	let visible = $state(false);
	let tooltipEl: HTMLDivElement;
	let triggerEl: HTMLDivElement;
	let position = $state({ top: 0, left: 0 });

	function show() {
		if (!enabled || !text) return;
		showTimeout = setTimeout(() => {
			updatePosition();
			visible = true;
		}, delay);
	}

	function hide() {
		if (showTimeout) {
			clearTimeout(showTimeout);
			showTimeout = null;
		}
		visible = false;
	}

	function updatePosition() {
		if (!triggerEl) return;
		const rect = triggerEl.getBoundingClientRect();
		const gap = 6;

		let top = 0;
		let left = 0;

		switch (placement) {
			case 'top':
				top = rect.top - gap;
				left = rect.left + rect.width / 2;
				break;
			case 'bottom':
				top = rect.bottom + gap;
				left = rect.left + rect.width / 2;
				break;
			case 'left':
				top = rect.top + rect.height / 2;
				left = rect.left - gap;
				break;
			case 'right':
				top = rect.top + rect.height / 2;
				left = rect.right + gap;
				break;
		}

		position = { top, left };
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="tooltip-trigger"
	bind:this={triggerEl}
	onmouseenter={show}
	onmouseleave={hide}
	onfocus={show}
	onblur={hide}
>
	{@render children()}
</div>

{#if visible && text}
	<div
		class="tooltip {placement}"
		bind:this={tooltipEl}
		style="top: {position.top}px; left: {position.left}px;"
		role="tooltip"
	>
		{text}
	</div>
{/if}

<style lang="scss">
	.tooltip-trigger {
		display: inline-flex;
	}

	.tooltip {
		position: fixed;
		z-index: 2147483647;
		padding: 4px 8px;
		border-radius: 4px;
		font-size: 12px;
		line-height: 1.4;
		color: #fff;
		background: rgba(0, 0, 0, 0.85);
		pointer-events: none;
		white-space: nowrap;
		animation: tooltipIn 0.15s ease;

		&.top {
			transform: translateX(-50%) translateY(-100%);
		}
		&.bottom {
			transform: translateX(-50%);
		}
		&.left {
			transform: translateX(-100%) translateY(-50%);
		}
		&.right {
			transform: translateY(-50%);
		}
	}

	@keyframes tooltipIn {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(-100%) scale(0.95);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) translateY(-100%) scale(1);
		}
	}
</style>
