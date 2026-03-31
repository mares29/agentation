/**
 * Svelte action for drag interactions — supports both drag-to-select rectangles
 * and element dragging with optional snapping.
 */

export interface DragSelectOptions {
	/** Called when drag starts */
	onStart?: (x: number, y: number) => void;
	/** Called during drag with current rectangle */
	onMove?: (rect: { x: number; y: number; width: number; height: number }) => void;
	/** Called when drag ends with final rectangle */
	onEnd?: (rect: { x: number; y: number; width: number; height: number }) => void;
	/** Minimum drag distance before selection starts (default: 5px) */
	threshold?: number;
	/** Whether to prevent default on mousedown */
	preventDefault?: boolean;
}

export function dragSelect(node: HTMLElement, options: DragSelectOptions) {
	let startX = 0;
	let startY = 0;
	let isDragging = false;
	let opts = options;

	function handleMouseDown(e: MouseEvent) {
		if (e.button !== 0) return;
		if (opts.preventDefault) e.preventDefault();

		startX = e.clientX;
		startY = e.clientY;
		isDragging = false;

		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
	}

	function handleMouseMove(e: MouseEvent) {
		const dx = e.clientX - startX;
		const dy = e.clientY - startY;
		const threshold = opts.threshold ?? 5;

		if (!isDragging && Math.abs(dx) + Math.abs(dy) < threshold) return;

		if (!isDragging) {
			isDragging = true;
			opts.onStart?.(startX, startY);
		}

		const rect = {
			x: Math.min(startX, e.clientX),
			y: Math.min(startY, e.clientY),
			width: Math.abs(dx),
			height: Math.abs(dy)
		};
		opts.onMove?.(rect);
	}

	function handleMouseUp(e: MouseEvent) {
		document.removeEventListener('mousemove', handleMouseMove);
		document.removeEventListener('mouseup', handleMouseUp);

		if (isDragging) {
			const dx = e.clientX - startX;
			const dy = e.clientY - startY;
			const rect = {
				x: Math.min(startX, e.clientX),
				y: Math.min(startY, e.clientY),
				width: Math.abs(dx),
				height: Math.abs(dy)
			};
			opts.onEnd?.(rect);
		}
		isDragging = false;
	}

	node.addEventListener('mousedown', handleMouseDown);

	return {
		update(newOptions: DragSelectOptions) {
			opts = newOptions;
		},
		destroy() {
			node.removeEventListener('mousedown', handleMouseDown);
			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
		}
	};
}

export interface DragElementOptions {
	/** Called when drag starts */
	onStart?: (x: number, y: number) => void;
	/** Called during drag with delta from start */
	onMove?: (dx: number, dy: number, x: number, y: number) => void;
	/** Called when drag ends */
	onEnd?: (dx: number, dy: number) => void;
	/** Snap grid size (0 = no snap) */
	snapSize?: number;
	/** Whether dragging is enabled */
	enabled?: boolean;
}

export function dragElement(node: HTMLElement, options: DragElementOptions) {
	let startX = 0;
	let startY = 0;
	let opts = options;

	function snap(value: number): number {
		const s = opts.snapSize ?? 0;
		return s > 0 ? Math.round(value / s) * s : value;
	}

	function handleMouseDown(e: MouseEvent) {
		if (e.button !== 0 || opts.enabled === false) return;
		e.preventDefault();
		e.stopPropagation();

		startX = e.clientX;
		startY = e.clientY;
		opts.onStart?.(e.clientX, e.clientY);

		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
	}

	function handleMouseMove(e: MouseEvent) {
		const dx = snap(e.clientX - startX);
		const dy = snap(e.clientY - startY);
		opts.onMove?.(dx, dy, e.clientX, e.clientY);
	}

	function handleMouseUp(e: MouseEvent) {
		document.removeEventListener('mousemove', handleMouseMove);
		document.removeEventListener('mouseup', handleMouseUp);

		const dx = snap(e.clientX - startX);
		const dy = snap(e.clientY - startY);
		opts.onEnd?.(dx, dy);
	}

	node.addEventListener('mousedown', handleMouseDown);

	return {
		update(newOptions: DragElementOptions) {
			opts = newOptions;
		},
		destroy() {
			node.removeEventListener('mousedown', handleMouseDown);
			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
		}
	};
}
