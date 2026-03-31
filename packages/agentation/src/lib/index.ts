// =============================================================================
// Agentation — Svelte 5
// =============================================================================
//
// A floating toolbar for annotating web pages and collecting structured feedback
// for AI coding agents.
//
// Usage:
//   import { Agentation } from 'agentation';
//   <Agentation />
//
// =============================================================================

// Main component
export { default as Agentation } from './components/PageFeedbackToolbar.svelte';
export { default as PageFeedbackToolbar } from './components/PageFeedbackToolbar.svelte';

// Shared components
export { default as AnnotationPopup } from './components/AnnotationPopup.svelte';
export { default as AnnotationMarker } from './components/AnnotationMarker.svelte';
export { default as Checkbox } from './components/Checkbox.svelte';
export { default as Switch } from './components/Switch.svelte';
export { default as Tooltip } from './components/Tooltip.svelte';
export { default as HelpTooltip } from './components/HelpTooltip.svelte';
export { default as SettingsPanel } from './components/SettingsPanel.svelte';

// Icons
export * from './components/icons/index.js';

// Actions
export { portal } from './actions/portal.js';
export { clickOutside } from './actions/click-outside.js';
export { dragSelect, dragElement } from './actions/drag.js';
export { tooltip } from './actions/tooltip.js';

// Stores
export { createToolbarStore } from './stores/toolbar.svelte.js';
export { createAnnotationsStore } from './stores/annotations.svelte.js';
export { createSessionStore } from './stores/session.svelte.js';
export { createDesignStore } from './stores/design.svelte.js';

// Svelte component detection
export {
	getSvelteComponentInfo,
	findNearestSvelteComponent,
	isSvelteDevMode,
	hasSvelteMeta,
	identifyElementWithSvelte
} from './utils/svelte-detection.js';

// Types
export type {
	Annotation,
	AnnotationIntent,
	AnnotationSeverity,
	AnnotationStatus,
	Session,
	SessionStatus,
	SessionWithAnnotations,
	ThreadMessage
} from './types.js';
