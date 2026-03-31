/**
 * Svelte action for tooltip positioning.
 * Shows a tooltip element on hover with configurable delay and placement.
 */

export interface TooltipOptions {
	/** Tooltip text content */
	text: string;
	/** Placement relative to target */
	placement?: 'top' | 'bottom' | 'left' | 'right';
	/** Delay before showing (ms) */
	delay?: number;
	/** Whether tooltip is enabled */
	enabled?: boolean;
}

export function tooltip(node: HTMLElement, options: TooltipOptions) {
	let opts = options;
	let tooltipEl: HTMLDivElement | null = null;
	let showTimeout: ReturnType<typeof setTimeout> | null = null;

	function createTooltip() {
		tooltipEl = document.createElement('div');
		tooltipEl.setAttribute('data-agentation-tooltip', '');
		tooltipEl.textContent = opts.text;
		Object.assign(tooltipEl.style, {
			position: 'fixed',
			zIndex: '2147483647',
			padding: '4px 8px',
			borderRadius: '4px',
			fontSize: '12px',
			lineHeight: '1.4',
			color: '#fff',
			backgroundColor: 'rgba(0, 0, 0, 0.85)',
			pointerEvents: 'none',
			whiteSpace: 'nowrap',
			opacity: '0',
			transition: 'opacity 0.15s ease'
		});
		document.body.appendChild(tooltipEl);

		const rect = node.getBoundingClientRect();
		const tipRect = tooltipEl.getBoundingClientRect();
		const placement = opts.placement ?? 'top';
		const gap = 6;

		let top = 0;
		let left = 0;

		switch (placement) {
			case 'top':
				top = rect.top - tipRect.height - gap;
				left = rect.left + (rect.width - tipRect.width) / 2;
				break;
			case 'bottom':
				top = rect.bottom + gap;
				left = rect.left + (rect.width - tipRect.width) / 2;
				break;
			case 'left':
				top = rect.top + (rect.height - tipRect.height) / 2;
				left = rect.left - tipRect.width - gap;
				break;
			case 'right':
				top = rect.top + (rect.height - tipRect.height) / 2;
				left = rect.right + gap;
				break;
		}

		// Clamp to viewport
		top = Math.max(4, Math.min(top, window.innerHeight - tipRect.height - 4));
		left = Math.max(4, Math.min(left, window.innerWidth - tipRect.width - 4));

		tooltipEl.style.top = `${top}px`;
		tooltipEl.style.left = `${left}px`;

		requestAnimationFrame(() => {
			if (tooltipEl) tooltipEl.style.opacity = '1';
		});
	}

	function removeTooltip() {
		if (showTimeout) {
			clearTimeout(showTimeout);
			showTimeout = null;
		}
		if (tooltipEl) {
			tooltipEl.remove();
			tooltipEl = null;
		}
	}

	function handleMouseEnter() {
		if (opts.enabled === false) return;
		const delay = opts.delay ?? 500;
		showTimeout = setTimeout(createTooltip, delay);
	}

	function handleMouseLeave() {
		removeTooltip();
	}

	node.addEventListener('mouseenter', handleMouseEnter);
	node.addEventListener('mouseleave', handleMouseLeave);

	return {
		update(newOptions: TooltipOptions) {
			opts = newOptions;
			if (tooltipEl) {
				tooltipEl.textContent = opts.text;
			}
		},
		destroy() {
			removeTooltip();
			node.removeEventListener('mouseenter', handleMouseEnter);
			node.removeEventListener('mouseleave', handleMouseLeave);
		}
	};
}
