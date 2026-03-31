import type {
	ToolbarMode,
	ToolbarTheme,
	ToolbarSettings,
	DetailLevel
} from '../types.js';

const DEFAULT_SETTINGS: ToolbarSettings = {
	detailLevel: 'standard',
	theme: 'light',
	blockInteractions: false,
	showMarkers: true,
	freezeAnimations: false,
	serverUrl: 'http://localhost:4747',
	webhookUrl: '',
	autoClear: false,
	markerColor: '#3b82f6'
};

export function createToolbarStore(initialSettings?: Partial<ToolbarSettings>) {
	let visible = $state(false);
	let mode = $state<ToolbarMode>('annotate');
	let settings = $state<ToolbarSettings>({ ...DEFAULT_SETTINGS, ...initialSettings });
	let isSettingsOpen = $state(false);
	let isHelpOpen = $state(false);
	let hoveredElement = $state<Element | null>(null);
	let highlightedElements = $state<Element[]>([]);
	let isAnimationsFrozen = $state(false);

	let theme = $derived(settings.theme);

	return {
		get visible() { return visible; },
		set visible(v: boolean) { visible = v; },

		get mode() { return mode; },
		set mode(v: ToolbarMode) { mode = v; },

		get settings() { return settings; },
		set settings(v: ToolbarSettings) { settings = v; },

		get theme() { return theme; },
		set theme(v: ToolbarTheme) { settings.theme = v; },

		get isSettingsOpen() { return isSettingsOpen; },
		set isSettingsOpen(v: boolean) { isSettingsOpen = v; },

		get isHelpOpen() { return isHelpOpen; },
		set isHelpOpen(v: boolean) { isHelpOpen = v; },

		get hoveredElement() { return hoveredElement; },
		set hoveredElement(v: Element | null) { hoveredElement = v; },

		get highlightedElements() { return highlightedElements; },
		set highlightedElements(v: Element[]) { highlightedElements = v; },

		get isAnimationsFrozen() { return isAnimationsFrozen; },
		set isAnimationsFrozen(v: boolean) { isAnimationsFrozen = v; },

		updateSetting<K extends keyof ToolbarSettings>(key: K, value: ToolbarSettings[K]) {
			settings = { ...settings, [key]: value };
		},

		toggleVisible() {
			visible = !visible;
		},

		resetMode() {
			mode = 'annotate';
		}
	};
}

export type ToolbarStore = ReturnType<typeof createToolbarStore>;
