/**
 * Svelte action that moves an element to a target container (default: document.body).
 * Replaces React's createPortal for rendering overlays outside the component tree.
 */
export function portal(node: HTMLElement, target: HTMLElement | string = document.body) {
	let targetEl: HTMLElement;

	function resolveTarget(t: HTMLElement | string): HTMLElement {
		if (typeof t === 'string') {
			const el = document.querySelector(t);
			if (!el) throw new Error(`Portal target "${t}" not found`);
			return el as HTMLElement;
		}
		return t;
	}

	function mount() {
		targetEl = resolveTarget(target);
		targetEl.appendChild(node);
	}

	mount();

	return {
		update(newTarget: HTMLElement | string) {
			target = newTarget;
			targetEl = resolveTarget(newTarget);
			targetEl.appendChild(node);
		},
		destroy() {
			if (node.parentNode) {
				node.parentNode.removeChild(node);
			}
		}
	};
}
