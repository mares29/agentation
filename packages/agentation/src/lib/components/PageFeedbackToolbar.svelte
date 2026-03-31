<script lang="ts">
	import { onMount } from 'svelte';
	import { portal } from '../actions/portal.js';
	import AnnotationPopup from './AnnotationPopup.svelte';
	import AnnotationMarker from './AnnotationMarker.svelte';
	import SettingsPanel from './SettingsPanel.svelte';
	import type { Annotation } from '../types.js';

	// =========================================================================
	// Props
	// =========================================================================

	type OutputDetailLevel = 'compact' | 'standard' | 'detailed' | 'forensic';

	let {
		serverUrl = 'http://localhost:4747',
		initialAnnotations = [],
		detailLevel = 'standard' as OutputDetailLevel,
		theme: initialTheme = 'light' as 'light' | 'dark',
		blockInteractions = true,
		markerColor = '#0088FF',
		visible: initialVisible = true,
		onAnnotationAdd,
		onAnnotationDelete,
		onAnnotationUpdate,
		onCopy,
		onSubmit
	}: {
		serverUrl?: string;
		initialAnnotations?: Annotation[];
		detailLevel?: OutputDetailLevel;
		theme?: 'light' | 'dark';
		blockInteractions?: boolean;
		markerColor?: string;
		visible?: boolean;
		onAnnotationAdd?: (annotation: Annotation) => void;
		onAnnotationDelete?: (annotation: Annotation) => void;
		onAnnotationUpdate?: (annotation: Annotation) => void;
		onCopy?: (text: string) => void;
		onSubmit?: (annotations: Annotation[]) => void;
	} = $props();

	// =========================================================================
	// State
	// =========================================================================

	let visible = $state(initialVisible);
	let theme = $state(initialTheme);
	let annotations = $state<Annotation[]>(initialAnnotations);
	let mode = $state<'annotate' | 'design' | 'rearrange'>('annotate');
	let outputDetail = $state(detailLevel);
	let autoClearAfterCopy = $state(false);
	let markerColorId = $state('blue');
	let isBlockingInteractions = $state(blockInteractions);
	let showMarkers = $state(true);
	let isAnimationsFrozen = $state(false);
	let isSettingsOpen = $state(false);
	let copied = $state(false);
	let sendState = $state<'idle' | 'sending' | 'sent' | 'failed'>('idle');

	// Popup state
	let popupVisible = $state(false);
	let popupPosition = $state({ x: 0, y: 0 });
	let editingAnnotation = $state<Annotation | null>(null);
	let pendingElement = $state<HTMLElement | null>(null);
	let pendingComputedStyles = $state('');

	// Hover state
	let hoveredElement = $state<HTMLElement | null>(null);
	let hoverRect = $state<DOMRect | null>(null);

	// Session
	let sessionId = $state<string | null>(null);
	let mcpConnected = $state(false);

	// Entrance animation
	let hasAnimated = $state(false);

	// Exiting markers
	let exitingIds = $state<Set<string>>(new Set());

	// =========================================================================
	// Color options
	// =========================================================================

	const COLOR_OPTIONS: Record<string, string> = {
		indigo: '#6155F5',
		blue: '#0088FF',
		cyan: '#00C3D0',
		green: '#34C759',
		yellow: '#FFCC00',
		orange: '#FF8D28',
		red: '#FF383C'
	};

	let activeMarkerColor = $derived(COLOR_OPTIONS[markerColorId] ?? markerColor);

	// =========================================================================
	// Element identification (imported dynamically to avoid SSR issues)
	// =========================================================================

	let identifyElement: ((el: HTMLElement) => { name: string; path: string }) | null = null;
	let getNearbyText: ((el: HTMLElement) => string) | null = null;
	let getElementClasses: ((el: HTMLElement) => string) | null = null;
	let getDetailedComputedStyles: ((el: HTMLElement) => string) | null = null;
	let getSvelteComponentInfo: ((el: HTMLElement) => { path: string | null; components: string[]; sourceFile: string | null }) | null = null;

	onMount(async () => {
		try {
			const utils = await import('../utils/element-identification.js');
			identifyElement = utils.identifyElement;
			getNearbyText = utils.getNearbyText;
			getElementClasses = utils.getElementClasses;
			getDetailedComputedStyles = utils.getDetailedComputedStyles;
		} catch {
			// Utilities not available
		}

		// Load Svelte component detection (dev mode only)
		try {
			const svelteUtils = await import('../utils/svelte-detection.js');
			if (svelteUtils.isSvelteDevMode()) {
				getSvelteComponentInfo = svelteUtils.getSvelteComponentInfo;
			}
		} catch {
			// Svelte detection not available
		}

		hasAnimated = true;

		// Check MCP connection
		checkMcpConnection();

		// Load persisted annotations
		try {
			const stored = localStorage.getItem(`agentation:annotations:${window.location.pathname}`);
			if (stored && annotations.length === 0) {
				annotations = JSON.parse(stored);
			}
		} catch {
			// ignore
		}
	});

	// =========================================================================
	// Persist annotations
	// =========================================================================

	$effect(() => {
		if (typeof window === 'undefined') return;
		try {
			localStorage.setItem(
				`agentation:annotations:${window.location.pathname}`,
				JSON.stringify(annotations)
			);
		} catch {
			// quota exceeded
		}
	});

	// =========================================================================
	// MCP connection check
	// =========================================================================

	async function checkMcpConnection() {
		try {
			const res = await fetch(`${serverUrl}/sessions`, { method: 'GET' });
			mcpConnected = res.ok;
		} catch {
			mcpConnected = false;
		}
	}

	// =========================================================================
	// Element click handling
	// =========================================================================

	function deepElementFromPoint(x: number, y: number): HTMLElement | null {
		let element = document.elementFromPoint(x, y) as HTMLElement | null;
		if (!element) return null;
		while (element?.shadowRoot) {
			const deeper = element.shadowRoot.elementFromPoint(x, y) as HTMLElement | null;
			if (!deeper || deeper === element) break;
			element = deeper;
		}
		return element;
	}

	function isToolbarElement(el: HTMLElement): boolean {
		let current: HTMLElement | null = el;
		while (current) {
			if (current.hasAttribute('data-feedback-toolbar')) return true;
			current = current.parentElement;
		}
		return false;
	}

	function isElementFixed(element: HTMLElement): boolean {
		let current: HTMLElement | null = element;
		while (current && current !== document.body) {
			const style = window.getComputedStyle(current);
			if (style.position === 'fixed' || style.position === 'sticky') return true;
			current = current.parentElement;
		}
		return false;
	}

	function handleDocumentClick(e: MouseEvent) {
		if (!visible || mode !== 'annotate' || popupVisible) return;

		const target = deepElementFromPoint(e.clientX, e.clientY);
		if (!target || isToolbarElement(target)) return;

		if (isBlockingInteractions) {
			e.preventDefault();
			e.stopPropagation();
		}

		pendingElement = target;

		const elInfo = identifyElement?.(target) ?? { name: target.tagName.toLowerCase(), path: '' };
		const stylesRaw = getDetailedComputedStyles?.(target);
		pendingComputedStyles = stylesRaw
			? Object.entries(stylesRaw).map(([k, v]) => `${k}: ${v}`).join('\n')
			: '';
		popupPosition = {
			x: e.clientX + 16,
			y: e.clientY + 16
		};
		popupVisible = true;
	}

	function handleDocumentMouseMove(e: MouseEvent) {
		if (!visible || mode !== 'annotate' || popupVisible) {
			if (hoveredElement) {
				hoveredElement = null;
				hoverRect = null;
			}
			return;
		}

		const target = deepElementFromPoint(e.clientX, e.clientY);
		if (!target || isToolbarElement(target)) {
			hoveredElement = null;
			hoverRect = null;
			return;
		}

		hoveredElement = target;
		hoverRect = target.getBoundingClientRect();
	}

	// =========================================================================
	// Global event listeners
	// =========================================================================

	$effect(() => {
		if (!visible || typeof document === 'undefined') return;

		document.addEventListener('click', handleDocumentClick, true);
		document.addEventListener('mousemove', handleDocumentMouseMove);

		return () => {
			document.removeEventListener('click', handleDocumentClick, true);
			document.removeEventListener('mousemove', handleDocumentMouseMove);
		};
	});

	// Keyboard shortcuts
	$effect(() => {
		if (typeof document === 'undefined') return;

		function handleKeyDown(e: KeyboardEvent) {
			// Cmd/Ctrl + Shift + A to toggle toolbar
			if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'a') {
				e.preventDefault();
				visible = !visible;
			}
		}

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	});

	// =========================================================================
	// Annotation CRUD
	// =========================================================================

	function addAnnotation(comment: string) {
		if (!pendingElement) return;

		const elInfo = identifyElement?.(pendingElement) ?? {
			name: pendingElement.tagName.toLowerCase(),
			path: ''
		};
		const classes = getElementClasses?.(pendingElement) ?? '';
		const nearby = getNearbyText?.(pendingElement) ?? '';
		const rect = pendingElement.getBoundingClientRect();
		const fixed = isElementFixed(pendingElement);

		// Detect Svelte component hierarchy (dev mode only)
		const svelteInfo = getSvelteComponentInfo?.(pendingElement);

		const annotation: Annotation = {
			id: crypto.randomUUID(),
			x: ((rect.left + rect.width / 2) / window.innerWidth) * 100,
			y: fixed ? rect.top + rect.height / 2 : rect.top + rect.height / 2 + window.scrollY,
			comment,
			element: svelteInfo?.path ? `${svelteInfo.path} ${elInfo.name}` : elInfo.name,
			elementPath: elInfo.path,
			timestamp: Date.now(),
			cssClasses: classes || undefined,
			nearbyText: nearby || undefined,
			isFixed: fixed || undefined,
			sourceFile: svelteInfo?.sourceFile || undefined,
			boundingBox: {
				x: rect.x,
				y: rect.y,
				width: rect.width,
				height: rect.height
			}
		};

		annotations = [...annotations, annotation];
		onAnnotationAdd?.(annotation);
		syncAnnotation(annotation);

		popupVisible = false;
		pendingElement = null;
	}

	function updateAnnotation(comment: string) {
		if (!editingAnnotation) return;

		annotations = annotations.map((a) =>
			a.id === editingAnnotation!.id ? { ...a, comment } : a
		);

		const updated = annotations.find((a) => a.id === editingAnnotation!.id);
		if (updated) onAnnotationUpdate?.(updated);

		editingAnnotation = null;
		popupVisible = false;
	}

	function deleteAnnotation(annotation: Annotation) {
		exitingIds = new Set([...exitingIds, annotation.id]);
		setTimeout(() => {
			annotations = annotations.filter((a) => a.id !== annotation.id);
			exitingIds = new Set([...exitingIds].filter((id) => id !== annotation.id));
			onAnnotationDelete?.(annotation);
		}, 200);
		popupVisible = false;
		editingAnnotation = null;
	}

	function clearAnnotations() {
		annotations.forEach((a) => {
			exitingIds = new Set([...exitingIds, a.id]);
		});
		setTimeout(() => {
			annotations = [];
			exitingIds = new Set();
		}, 200);
	}

	function editAnnotation(annotation: Annotation) {
		editingAnnotation = annotation;
		popupPosition = {
			x: (annotation.x / 100) * window.innerWidth + 16,
			y: (annotation.isFixed ? annotation.y : annotation.y - window.scrollY) + 16
		};
		popupVisible = true;
	}

	// =========================================================================
	// Server sync
	// =========================================================================

	async function syncAnnotation(annotation: Annotation) {
		if (!mcpConnected) return;
		try {
			if (!sessionId) {
				const res = await fetch(`${serverUrl}/sessions`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ url: window.location.href })
				});
				if (res.ok) {
					const data = await res.json();
					sessionId = data.id;
				}
			}
			if (sessionId) {
				await fetch(`${serverUrl}/annotations`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ ...annotation, sessionId })
				});
			}
		} catch {
			// sync failed silently
		}
	}

	// =========================================================================
	// Copy / Send
	// =========================================================================

	async function copyAnnotations() {
		const output = generateMarkdownOutput();
		try {
			await navigator.clipboard.writeText(output);
			copied = true;
			onCopy?.(output);
			setTimeout(() => (copied = false), 2000);
			if (autoClearAfterCopy) {
				setTimeout(clearAnnotations, 500);
			}
		} catch {
			// fallback
		}
	}

	async function sendToAgent() {
		if (sendState !== 'idle') return;
		sendState = 'sending';
		try {
			if (!sessionId) {
				const res = await fetch(`${serverUrl}/sessions`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ url: window.location.href })
				});
				if (res.ok) {
					const data = await res.json();
					sessionId = data.id;
				}
			}
			if (sessionId) {
				for (const a of annotations) {
					await fetch(`${serverUrl}/annotations`, {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ ...a, sessionId })
					});
				}
			}
			onSubmit?.(annotations);
			sendState = 'sent';
			setTimeout(() => (sendState = 'idle'), 2000);
		} catch {
			sendState = 'failed';
			setTimeout(() => (sendState = 'idle'), 2000);
		}
	}

	function generateMarkdownOutput(): string {
		if (annotations.length === 0) return '';

		let output = `# Page Feedback\n\n`;
		output += `**URL:** ${typeof window !== 'undefined' ? window.location.href : ''}\n\n`;

		annotations.forEach((a, i) => {
			output += `## ${i + 1}. ${a.element}\n\n`;
			if (a.comment) output += `${a.comment}\n\n`;
			if (a.elementPath) output += `**Path:** \`${a.elementPath}\`\n`;
			if (a.cssClasses) output += `**Classes:** \`${a.cssClasses}\`\n`;
			if (a.sourceFile) output += `**Source:** \`${a.sourceFile}\`\n`;
			if (a.selectedText) output += `**Selected text:** "${a.selectedText}"\n`;
			if (a.nearbyText) output += `**Nearby text:** ${a.nearbyText}\n`;
			if (a.boundingBox) {
				output += `**Position:** ${Math.round(a.boundingBox.x)}, ${Math.round(a.boundingBox.y)} (${Math.round(a.boundingBox.width)}x${Math.round(a.boundingBox.height)})\n`;
			}
			if (outputDetail === 'detailed' || outputDetail === 'forensic') {
				if (a.fullPath) output += `**Full path:** \`${a.fullPath}\`\n`;
				if (a.accessibility) output += `**Accessibility:** ${a.accessibility}\n`;
			}
			if (outputDetail === 'forensic') {
				if (a.computedStyles) output += `**Computed styles:** \`${a.computedStyles}\`\n`;
			}
			output += '\n';
		});

		return output.trim();
	}

	// =========================================================================
	// Animation freeze
	// =========================================================================

	async function toggleAnimationFreeze() {
		try {
			const freezeUtils = await import('../utils/freeze-animations.js');
			if (isAnimationsFrozen) {
				freezeUtils.unfreeze();
			} else {
				freezeUtils.freeze();
			}
			isAnimationsFrozen = !isAnimationsFrozen;
		} catch {
			// freeze utils not available
		}
	}

	// =========================================================================
	// Settings handler
	// =========================================================================

	function handleSettingsChange(key: string, value: unknown) {
		switch (key) {
			case 'outputDetail':
				outputDetail = value as OutputDetailLevel;
				break;
			case 'markerColorId':
				markerColorId = value as string;
				break;
			case 'blockInteractions':
				isBlockingInteractions = value as boolean;
				break;
			case 'autoClearAfterCopy':
				autoClearAfterCopy = value as boolean;
				break;
			case 'serverUrl':
				// serverUrl is a prop, handle externally
				break;
		}
	}

	// =========================================================================
	// Theme toggle
	// =========================================================================

	function toggleTheme() {
		theme = theme === 'light' ? 'dark' : 'light';
	}
</script>

<!-- Hover highlight overlay -->
{#if hoveredElement && hoverRect && visible && mode === 'annotate' && !popupVisible}
	<div
		class="hover-highlight"
		style="
			position: fixed;
			top: {hoverRect.top}px;
			left: {hoverRect.left}px;
			width: {hoverRect.width}px;
			height: {hoverRect.height}px;
		"
		data-feedback-toolbar
	></div>
{/if}

<!-- Annotation markers -->
{#each annotations as annotation, i (annotation.id)}
	<AnnotationMarker
		{annotation}
		index={i}
		{showMarkers}
		markerColor={activeMarkerColor}
		onclick={editAnnotation}
		ondelete={deleteAnnotation}
		isExiting={exitingIds.has(annotation.id)}
	/>
{/each}

<!-- Annotation popup -->
{#if popupVisible}
	<AnnotationPopup
		annotation={editingAnnotation}
		position={popupPosition}
		computedStyles={pendingComputedStyles}
		isEditing={editingAnnotation !== null}
		{theme}
		onsubmit={(comment) => {
			if (editingAnnotation) {
				updateAnnotation(comment);
			} else {
				addAnnotation(comment);
			}
		}}
		ondelete={() => {
			if (editingAnnotation) deleteAnnotation(editingAnnotation);
		}}
		oncancel={() => {
			popupVisible = false;
			editingAnnotation = null;
			pendingElement = null;
		}}
	/>
{/if}

<!-- Main toolbar -->
{#if visible}
	<div use:portal>
		<div
			class="toolbar-container"
			class:animate={hasAnimated}
			data-feedback-toolbar
			data-agentation-theme={theme}
			data-agentation-accent={markerColorId}
		>
			<div class="toolbar" class:dark={theme === 'dark'}>
				<!-- Bunny icon / branding -->
				<button type="button" class="toolbar-btn brand-btn" title="Agentation">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
						<path d="M11.5 12L5.5 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						<path d="M18.5 6.75L5.5 6.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						<path d="M9.25 17.25L5.5 17.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						<path d="M16 12.75L16.5179 13.9677C16.8078 14.6494 17.3506 15.1922 18.0323 15.4821L19.25 16L18.0323 16.5179C17.3506 16.8078 16.8078 17.3506 16.5179 18.0323L16 19.25L15.4821 18.0323C15.1922 17.3506 14.6494 16.8078 13.9677 16.5179L12.75 16L13.9677 15.4821C14.6494 15.1922 15.1922 14.6494 15.4821 13.9677L16 12.75Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
					</svg>
					{#if annotations.length > 0}
						<span class="badge">{annotations.length}</span>
					{/if}
				</button>

				<div class="toolbar-divider"></div>

				<!-- Copy button -->
				<button
					type="button"
					class="toolbar-btn"
					title="Copy annotations"
					disabled={annotations.length === 0}
					onclick={copyAnnotations}
				>
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
						{#if copied}
							<path d="M12 20C7.58172 20 4 16.4182 4 12C4 7.58172 7.58172 4 12 4C16.4182 4 20 7.58172 20 12C20 16.4182 16.4182 20 12 20Z" stroke="var(--agentation-color-green, #34C759)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
							<path d="M15 10L11 14.25L9.25 12.25" stroke="var(--agentation-color-green, #34C759)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						{:else}
							<path d="M4.75 11.25C4.75 10.4216 5.42157 9.75 6.25 9.75H12.75C13.5784 9.75 14.25 10.4216 14.25 11.25V17.75C14.25 18.5784 13.5784 19.25 12.75 19.25H6.25C5.42157 19.25 4.75 18.5784 4.75 17.75V11.25Z" stroke="currentColor" stroke-width="1.5" />
							<path d="M17.25 14.25H17.75C18.5784 14.25 19.25 13.5784 19.25 12.75V6.25C19.25 5.42157 18.5784 4.75 17.75 4.75H11.25C10.4216 4.75 9.75 5.42157 9.75 6.25V6.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
						{/if}
					</svg>
				</button>

				<!-- Send to agent -->
				<button
					type="button"
					class="toolbar-btn"
					title="Send to agent"
					disabled={annotations.length === 0}
					onclick={sendToAgent}
				>
					<svg width="20" height="20" viewBox="0 0 22 21" fill="none">
						{#if sendState === 'sent'}
							<path d="M11 19C6.58172 19 3 15.4182 3 11C3 6.58172 6.58172 3 11 3C15.4182 3 19 6.58172 19 11C19 15.4182 15.4182 19 11 19Z" stroke="var(--agentation-color-green, #34C759)" stroke-width="1.5" />
							<path d="M14 9L10 13.25L8.25 11.25" stroke="var(--agentation-color-green, #34C759)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						{:else}
							<path d="M9.5 5H6.5C4.84315 5 3.5 6.34315 3.5 8V15C3.5 16.6569 4.84315 18 6.5 18H13.5C15.1569 18 16.5 16.6569 16.5 15V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
							<path d="M13.5 8.5L18.5 3.5M18.5 3.5L14.4524 3.5M18.5 3.5L18.5 7.54762" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
							<path d="M7.5 13.75H12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
							<path d="M7.5 10.75H10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
						{/if}
					</svg>
				</button>

				<div class="toolbar-divider"></div>

				<!-- Toggle markers visibility -->
				<button
					type="button"
					class="toolbar-btn"
					title={showMarkers ? 'Hide markers' : 'Show markers'}
					onclick={() => (showMarkers = !showMarkers)}
				>
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
						{#if showMarkers}
							<path d="M3.91752 12.7539C3.65127 12.2996 3.65037 11.7515 3.9149 11.2962C4.9042 9.59346 7.72688 5.49994 12 5.49994C16.2731 5.49994 19.0958 9.59346 20.0851 11.2962C20.3496 11.7515 20.3487 12.2996 20.0825 12.7539C19.0908 14.4459 16.2694 18.4999 12 18.4999C7.73064 18.4999 4.90918 14.4459 3.91752 12.7539Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
							<path d="M12 14.8261C13.5608 14.8261 14.8261 13.5608 14.8261 12C14.8261 10.4392 13.5608 9.17392 12 9.17392C10.4392 9.17392 9.17391 10.4392 9.17391 12C9.17391 13.5608 10.4392 14.8261 12 14.8261Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						{:else}
							<path d="M18.6025 9.28503C18.9174 8.9701 19.4364 8.99481 19.7015 9.35271C20.1484 9.95606 20.4943 10.507 20.7342 10.9199C21.134 11.6086 21.1329 12.4454 20.7303 13.1328C20.2144 14.013 19.2151 15.5225 17.7723 16.8193C16.3293 18.1162 14.3852 19.2497 12.0008 19.25C11.4192 19.25 10.8638 19.1823 10.3355 19.0613C9.77966 18.934 9.63498 18.2525 10.0382 17.8493Z" fill="currentColor" />
							<path d="M5 19L19 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
						{/if}
					</svg>
				</button>

				<!-- Freeze animations -->
				<button
					type="button"
					class="toolbar-btn"
					title={isAnimationsFrozen ? 'Resume animations' : 'Freeze animations'}
					onclick={toggleAnimationFreeze}
				>
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
						{#if isAnimationsFrozen}
							<path d="M17.75 10.701C18.75 11.2783 18.75 12.7217 17.75 13.299L8.75 18.4952C7.75 19.0725 6.5 18.3509 6.5 17.1962L6.5 6.80384C6.5 5.64914 7.75 4.92746 8.75 5.50481L17.75 10.701Z" stroke="currentColor" stroke-width="1.5" />
						{:else}
							<path d="M8 6L8 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
							<path d="M16 18L16 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
						{/if}
					</svg>
				</button>

				<!-- Clear all -->
				<button
					type="button"
					class="toolbar-btn danger"
					title="Clear all annotations"
					disabled={annotations.length === 0}
					onclick={clearAnnotations}
				>
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
						<path d="M13.5 4C14.7426 4 15.75 5.00736 15.75 6.25V7H18.5C18.9142 7 19.25 7.33579 19.25 7.75C19.25 8.16421 18.9142 8.5 18.5 8.5H17.9678L17.6328 16.2217C17.61 16.7475 17.5912 17.1861 17.5469 17.543C17.5015 17.9087 17.4225 18.2506 17.2461 18.5723C16.9747 19.0671 16.5579 19.4671 16.0518 19.7168C15.7227 19.8791 15.3772 19.9422 15.0098 19.9717C14.6514 20.0004 14.2126 20 13.6865 20H10.3135C9.78735 20 9.34856 20.0004 8.99023 19.9717C8.62278 19.9422 8.27729 19.8791 7.94824 19.7168C7.44205 19.4671 7.02532 19.0671 6.75391 18.5723C6.57751 18.2506 6.49853 17.9087 6.45312 17.543C6.40883 17.1861 6.39005 16.7475 6.36719 16.2217L6.03223 8.5H5.5C5.08579 8.5 4.75 8.16421 4.75 7.75C4.75 7.33579 5.08579 7 5.5 7H8.25V6.25C8.25 5.00736 9.25736 4 10.5 4H13.5Z" fill="currentColor" />
					</svg>
				</button>

				<div class="toolbar-divider"></div>

				<!-- Theme toggle -->
				<button
					type="button"
					class="toolbar-btn"
					title={theme === 'light' ? 'Dark mode' : 'Light mode'}
					onclick={toggleTheme}
				>
					<svg width="16" height="16" viewBox="0 0 20 20" fill="none">
						{#if theme === 'light'}
							<path d="M15.5 10.4955C15.4037 11.5379 15.0124 12.5314 14.3721 13.3596C13.7317 14.1878 12.8688 14.8165 11.8841 15.1722C10.8995 15.5278 9.83397 15.5957 8.81217 15.3679C7.79038 15.1401 6.8546 14.6259 6.11434 13.8857C5.37408 13.1454 4.85995 12.2096 4.63211 11.1878C4.40427 10.166 4.47215 9.10048 4.82781 8.11585C5.18346 7.13123 5.81218 6.26825 6.64039 5.62791C7.4686 4.98756 8.46206 4.59634 9.5045 4.5C8.89418 5.32569 8.60049 6.34302 8.67685 7.36695C8.75321 8.39087 9.19454 9.35339 9.92058 10.0794C10.6466 10.8055 11.6091 11.2468 12.6331 11.3231C13.657 11.3995 14.6743 11.1058 15.5 10.4955Z" stroke="currentColor" stroke-width="1.13793" stroke-linecap="round" stroke-linejoin="round" />
						{:else}
							<path d="M9.99999 12.7082C11.4958 12.7082 12.7083 11.4956 12.7083 9.99984C12.7083 8.50407 11.4958 7.2915 9.99999 7.2915C8.50422 7.2915 7.29166 8.50407 7.29166 9.99984C7.29166 11.4956 8.50422 12.7082 9.99999 12.7082Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
							<path d="M10 3.9585V5.05698" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M10 14.9429V16.0414" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M5.7269 5.72656L6.50682 6.50649" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M13.4932 13.4932L14.2731 14.2731" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M3.95834 10H5.05683" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M14.9432 10H16.0417" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M5.7269 14.2731L6.50682 13.4932" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
							<path d="M13.4932 6.50649L14.2731 5.72656" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
						{/if}
					</svg>
				</button>

				<!-- Settings -->
				<button
					type="button"
					class="toolbar-btn"
					title="Settings"
					class:active={isSettingsOpen}
					onclick={() => (isSettingsOpen = !isSettingsOpen)}
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
						<path d="M10.6504 5.81117C10.9939 4.39628 13.0061 4.39628 13.3496 5.81117C13.5715 6.72517 14.6187 7.15891 15.4219 6.66952C16.6652 5.91193 18.0881 7.33479 17.3305 8.57815C16.8411 9.38134 17.2748 10.4285 18.1888 10.6504C19.6037 10.9939 19.6037 13.0061 18.1888 13.3496C17.2748 13.5715 16.8411 14.6187 17.3305 15.4219C18.0881 16.6652 16.6652 18.0881 15.4219 17.3305C14.6187 16.8411 13.5715 17.2748 13.3496 18.1888C13.0061 19.6037 10.9939 19.6037 10.6504 18.1888C10.4285 17.2748 9.38135 16.8411 8.57815 17.3305C7.33479 18.0881 5.91193 16.6652 6.66952 15.4219C7.15891 14.6187 6.72517 13.5715 5.81117 13.3496C4.39628 13.0061 4.39628 10.9939 5.81117 10.6504C6.72517 10.4285 7.15891 9.38134 6.66952 8.57815C5.91193 7.33479 7.33479 5.91192 8.57815 6.66952C9.38135 7.15891 10.4285 6.72517 10.6504 5.81117Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						<circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.5" />
					</svg>
				</button>

				<!-- Close toolbar -->
				<button
					type="button"
					class="toolbar-btn"
					title="Close toolbar (Cmd+Shift+A)"
					onclick={() => (visible = false)}
				>
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
						<path d="M16.7198 6.21973C17.0127 5.92683 17.4874 5.92683 17.7803 6.21973C18.0732 6.51262 18.0732 6.9874 17.7803 7.28027L13.0606 12L17.7803 16.7197C18.0732 17.0126 18.0732 17.4874 17.7803 17.7803C17.4875 18.0731 17.0127 18.0731 16.7198 17.7803L12.0001 13.0605L7.28033 17.7803C6.98746 18.0731 6.51268 18.0731 6.21979 17.7803C5.92689 17.4874 5.92689 17.0126 6.21979 16.7197L10.9395 12L6.21979 7.28027C5.92689 6.98738 5.92689 6.51262 6.21979 6.21973C6.51268 5.92683 6.98744 5.92683 7.28033 6.21973L12.0001 10.9395L16.7198 6.21973Z" fill="currentColor" />
					</svg>
				</button>

				<!-- Settings panel -->
				<SettingsPanel
					visible={isSettingsOpen}
					{theme}
					{outputDetail}
					{autoClearAfterCopy}
					blockInteractions={isBlockingInteractions}
					{markerColorId}
					{serverUrl}
					{mcpConnected}
					onclose={() => (isSettingsOpen = false)}
					onchange={handleSettingsChange}
				/>
			</div>
		</div>
	</div>
{/if}

<style lang="scss">
	:global([data-agentation-theme='dark']) {
		--agentation-color-bg: #1e1e1e;
		--agentation-color-text: #e5e5e5;
		--agentation-color-text-secondary: rgba(255, 255, 255, 0.5);
		--agentation-color-border: rgba(255, 255, 255, 0.1);
		--agentation-color-switch-off: rgba(255, 255, 255, 0.15);
	}

	:global([data-agentation-theme='light']) {
		--agentation-color-bg: #ffffff;
		--agentation-color-text: #1a1a1a;
		--agentation-color-text-secondary: rgba(0, 0, 0, 0.5);
		--agentation-color-border: rgba(0, 0, 0, 0.1);
		--agentation-color-switch-off: rgba(0, 0, 0, 0.15);
	}

	:global(:root) {
		--agentation-color-green: #34C759;
		--agentation-color-red: #FF383C;
		--agentation-color-accent: #0088FF;
	}

	.hover-highlight {
		z-index: 2147483630;
		border: 2px solid var(--agentation-color-accent, #0088FF);
		border-radius: 3px;
		pointer-events: none;
		background: rgba(0, 136, 255, 0.06);
		transition: all 0.1s ease;
	}

	.toolbar-container {
		position: fixed;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 2147483647;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;

		&.animate {
			animation: toolbarEnter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
		}
	}

	.toolbar {
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 6px;
		background: var(--agentation-color-bg, #fff);
		border: 1px solid var(--agentation-color-border, rgba(0, 0, 0, 0.1));
		border-radius: 14px;
		box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.06);
		position: relative;

		&.dark {
			box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(0, 0, 0, 0.2);
		}
	}

	.toolbar-btn {
		all: unset;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: 8px;
		cursor: pointer;
		color: var(--agentation-color-text, #1a1a1a);
		transition: background 0.15s ease, opacity 0.15s ease;
		position: relative;

		&:hover {
			background: rgba(0, 0, 0, 0.06);
		}

		&:active {
			background: rgba(0, 0, 0, 0.1);
		}

		&:disabled {
			opacity: 0.3;
			cursor: not-allowed;
		}

		&.active {
			background: rgba(0, 0, 0, 0.08);
		}

		&.danger:hover:not(:disabled) {
			color: var(--agentation-color-red, #FF383C);
		}
	}

	:global([data-agentation-theme='dark']) .toolbar-btn {
		&:hover {
			background: rgba(255, 255, 255, 0.08);
		}
		&:active {
			background: rgba(255, 255, 255, 0.12);
		}
		&.active {
			background: rgba(255, 255, 255, 0.1);
		}
	}

	.brand-btn {
		color: var(--agentation-color-accent, #0088FF);
	}

	.badge {
		position: absolute;
		top: -2px;
		right: -2px;
		min-width: 16px;
		height: 16px;
		padding: 0 4px;
		background: var(--agentation-color-accent, #0088FF);
		color: white;
		border-radius: 8px;
		font-size: 10px;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
		animation: badgeEnter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.toolbar-divider {
		width: 1px;
		height: 20px;
		background: var(--agentation-color-border, rgba(0, 0, 0, 0.1));
		margin: 0 2px;
		flex-shrink: 0;
	}

	@keyframes toolbarEnter {
		0% {
			opacity: 0;
			transform: translateX(-50%) translateY(20px) scale(0.9);
		}
		100% {
			opacity: 1;
			transform: translateX(-50%) translateY(0) scale(1);
		}
	}

	@keyframes badgeEnter {
		0% {
			transform: scale(0);
		}
		100% {
			transform: scale(1);
		}
	}
</style>
