<script lang="ts">
	import type { Annotation } from '../types.js';

	let {
		annotation,
		index,
		showMarkers = true,
		markerColor = '#3b82f6',
		onclick,
		ondelete,
		isExiting = false,
		isPending = false
	}: {
		annotation: Annotation;
		index: number;
		showMarkers?: boolean;
		markerColor?: string;
		onclick?: (annotation: Annotation) => void;
		ondelete?: (annotation: Annotation) => void;
		isExiting?: boolean;
		isPending?: boolean;
	} = $props();

	let isHovered = $state(false);

	let markerStyle = $derived(() => {
		const styles: Record<string, string> = {
			left: `${annotation.x}%`,
			'background-color': markerColor,
			'z-index': '2147483640'
		};

		if (annotation.isFixed) {
			styles.position = 'fixed';
			styles.top = `${annotation.y}px`;
		} else {
			styles.position = 'absolute';
			styles.top = `${annotation.y}px`;
		}

		return Object.entries(styles)
			.map(([k, v]) => `${k}: ${v}`)
			.join('; ');
	});
</script>

{#if showMarkers}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="marker"
		class:entering={!isExiting && !isPending}
		class:exiting={isExiting}
		class:pending={isPending}
		class:hovered={isHovered}
		style={markerStyle()}
		onmouseenter={() => (isHovered = true)}
		onmouseleave={() => (isHovered = false)}
		onclick={() => onclick?.(annotation)}
		onkeydown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') onclick?.(annotation);
			if (e.key === 'Delete' || e.key === 'Backspace') ondelete?.(annotation);
		}}
		role="button"
		tabindex="0"
		aria-label="Annotation {index + 1}: {annotation.comment || annotation.element}"
		data-feedback-toolbar
	>
		<span class="marker-number">{index + 1}</span>

		{#if isHovered}
			<div class="marker-tooltip">
				{#if annotation.comment}
					<span class="marker-tooltip-comment">{annotation.comment}</span>
				{:else}
					<span class="marker-tooltip-element">{annotation.element}</span>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style lang="scss">
	.marker {
		position: absolute;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transform: translate(-50%, -50%);
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
		transition: transform 0.15s ease, background-color 0.15s ease;
		user-select: none;

		&.entering {
			animation: markerIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
		}

		&.exiting {
			animation: markerOut 0.2s ease forwards;
		}

		&.pending {
			opacity: 0.6;
		}

		&.hovered {
			transform: translate(-50%, -50%) scale(1.15);
			z-index: 2147483645 !important;
		}
	}

	.marker-number {
		font-size: 11px;
		font-weight: 600;
		color: white;
		line-height: 1;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
	}

	.marker-tooltip {
		position: absolute;
		bottom: calc(100% + 6px);
		left: 50%;
		transform: translateX(-50%);
		background: rgba(0, 0, 0, 0.85);
		color: white;
		padding: 4px 8px;
		border-radius: 4px;
		font-size: 12px;
		line-height: 1.4;
		white-space: nowrap;
		max-width: 200px;
		overflow: hidden;
		text-overflow: ellipsis;
		pointer-events: none;
		animation: tooltipIn 0.15s ease;
	}

	.marker-tooltip-comment {
		color: white;
	}

	.marker-tooltip-element {
		color: rgba(255, 255, 255, 0.7);
		font-style: italic;
	}

	@keyframes markerIn {
		0% {
			transform: translate(-50%, -50%) scale(0);
			opacity: 0;
		}
		100% {
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
	}

	@keyframes markerOut {
		0% {
			transform: translate(-50%, -50%) scale(1);
			opacity: 1;
		}
		100% {
			transform: translate(-50%, -50%) scale(0);
			opacity: 0;
		}
	}

	@keyframes tooltipIn {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(4px);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) translateY(0);
		}
	}
</style>
