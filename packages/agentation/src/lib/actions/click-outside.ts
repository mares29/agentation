/**
 * Svelte action that fires a callback when a click occurs outside the element.
 * Used for closing popups, dropdowns, and panels.
 */
export function clickOutside(node: HTMLElement, callback: () => void) {
	function handleClick(event: MouseEvent) {
		if (!node.contains(event.target as Node)) {
			callback();
		}
	}

	// Delay binding to avoid capturing the click that opened the element
	setTimeout(() => {
		document.addEventListener('click', handleClick, true);
	}, 0);

	return {
		update(newCallback: () => void) {
			callback = newCallback;
		},
		destroy() {
			document.removeEventListener('click', handleClick, true);
		}
	};
}
