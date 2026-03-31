/**
 * Svelte 5 component detection — equivalent of react-detection.ts.
 *
 * In dev mode, Svelte 5 attaches `__svelte_meta` to DOM elements with:
 *   - loc: { file, line, column }
 *   - parent: { type, componentTag, line, column, parent }
 *
 * The parent chain walks through component boundaries, {#if}, {#each},
 * {@render}, and {#snippet} blocks up to the root component.
 *
 * This only works in dev mode — production builds strip all metadata.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SvelteMetaLoc {
	file: string;
	line: number;
	column: number;
	char?: number;
}

interface SvelteMetaParent {
	type: 'component' | 'if' | 'each' | 'render' | 'snippet';
	componentTag?: string;
	line?: number;
	column?: number;
	parent: SvelteMetaParent | null;
}

interface SvelteMeta {
	loc: SvelteMetaLoc;
	parent?: SvelteMetaParent;
}

interface SvelteComponentInfo {
	/** Component hierarchy string, e.g. "<App> <Dashboard> <Button>" */
	path: string | null;
	/** Array of component names from innermost to outermost */
	components: string[];
	/** Source file of the element */
	sourceFile: string | null;
}

// ---------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------

/**
 * Check if Svelte dev-mode metadata is available on a given element.
 */
export function hasSvelteMeta(element: Element): boolean {
	return '__svelte_meta' in element;
}

/**
 * Check if Svelte component detection is available (dev mode).
 * Call this once to decide whether to show component info in the UI.
 */
export function isSvelteDevMode(): boolean {
	if (typeof document === 'undefined') return false;
	// Probe the first element we can find for __svelte_meta
	const probe = document.querySelector('[class]') ?? document.body.firstElementChild;
	return probe ? hasSvelteMeta(probe) : false;
}

/**
 * Get the Svelte component hierarchy for a DOM element.
 *
 * Returns the component ancestry chain by walking __svelte_meta.parent,
 * filtering for entries where type === "component".
 */
export function getSvelteComponentInfo(element: HTMLElement): SvelteComponentInfo {
	const meta = (element as any).__svelte_meta as SvelteMeta | undefined;

	if (!meta) {
		return { path: null, components: [], sourceFile: null };
	}

	const sourceFile = meta.loc?.file ?? null;
	const components: string[] = [];

	// Walk the parent chain, collecting component names
	let current: SvelteMetaParent | null | undefined = meta.parent;
	while (current) {
		if (current.type === 'component' && current.componentTag) {
			components.push(current.componentTag);
		}
		current = current.parent;
	}

	// components is innermost-first, path displays outermost-first
	const reversed = [...components].reverse();
	const path = reversed.length > 0
		? reversed.map((name) => `<${name}>`).join(' ')
		: null;

	return { path, components, sourceFile };
}

/**
 * Get a combined element name with Svelte component context.
 *
 * If Svelte dev metadata is available, prepends the component path
 * to the element name (e.g. "<App> <Button> button.primary").
 */
export function identifyElementWithSvelte(
	element: HTMLElement,
	identifyElement: (el: HTMLElement) => { name: string; path: string }
): {
	name: string;
	elementName: string;
	path: string;
	svelteComponents: string | null;
	sourceFile: string | null;
} {
	const { name: elementName, path } = identifyElement(element);
	const info = getSvelteComponentInfo(element);

	return {
		name: info.path ? `${info.path} ${elementName}` : elementName,
		elementName,
		path,
		svelteComponents: info.path,
		sourceFile: info.sourceFile
	};
}

/**
 * Format a source file location for editor linking.
 * Returns a vscode:// URL if the file path is available.
 */
export function formatSvelteSourceLocation(
	sourceFile: string,
	line?: number,
	column?: number
): string {
	if (!sourceFile) return '';
	const loc = line != null ? `:${line}${column != null ? `:${column}` : ''}` : '';
	return `${sourceFile}${loc}`;
}

/**
 * Walk up the DOM tree to find the nearest element with Svelte metadata.
 * Useful when the clicked element itself doesn't have metadata but a parent does.
 */
export function findNearestSvelteComponent(element: HTMLElement): SvelteComponentInfo {
	let current: HTMLElement | null = element;

	while (current) {
		if (hasSvelteMeta(current)) {
			return getSvelteComponentInfo(current);
		}
		current = current.parentElement;
	}

	return { path: null, components: [], sourceFile: null };
}
