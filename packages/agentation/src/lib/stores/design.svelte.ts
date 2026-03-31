import type { PlacedComponent, RearrangeSection, DrawStroke } from '../types.js';

export function createDesignStore() {
	let placements = $state<PlacedComponent[]>([]);
	let selectedPlacementId = $state<string | null>(null);
	let paletteSearch = $state('');
	let isPaletteOpen = $state(false);

	// Rearrange mode
	let sections = $state<RearrangeSection[]>([]);
	let selectedSectionId = $state<string | null>(null);
	let isCapturing = $state(false);

	// Drawing mode
	let strokes = $state<DrawStroke[]>([]);
	let currentStroke = $state<DrawStroke | null>(null);
	let strokeColor = $state('#ef4444');
	let strokeWidth = $state(3);
	let isDrawing = $state(false);

	// Wireframe mode
	let isWireframeMode = $state(false);
	let wireframeContext = $state('');

	let placementCount = $derived(placements.length);
	let sectionCount = $derived(sections.length);
	let strokeCount = $derived(strokes.length);

	return {
		// Placements
		get placements() { return placements; },
		set placements(v: PlacedComponent[]) { placements = v; },
		get selectedPlacementId() { return selectedPlacementId; },
		set selectedPlacementId(v: string | null) { selectedPlacementId = v; },
		get paletteSearch() { return paletteSearch; },
		set paletteSearch(v: string) { paletteSearch = v; },
		get isPaletteOpen() { return isPaletteOpen; },
		set isPaletteOpen(v: boolean) { isPaletteOpen = v; },
		get placementCount() { return placementCount; },

		addPlacement(placement: PlacedComponent) {
			placements = [...placements, placement];
		},
		updatePlacement(id: string, updates: Partial<PlacedComponent>) {
			placements = placements.map((p) =>
				p.id === id ? { ...p, ...updates } : p
			);
		},
		removePlacement(id: string) {
			placements = placements.filter((p) => p.id !== id);
			if (selectedPlacementId === id) selectedPlacementId = null;
		},

		// Sections (rearrange)
		get sections() { return sections; },
		set sections(v: RearrangeSection[]) { sections = v; },
		get selectedSectionId() { return selectedSectionId; },
		set selectedSectionId(v: string | null) { selectedSectionId = v; },
		get isCapturing() { return isCapturing; },
		set isCapturing(v: boolean) { isCapturing = v; },
		get sectionCount() { return sectionCount; },

		addSection(section: RearrangeSection) {
			sections = [...sections, section];
		},
		updateSection(id: string, updates: Partial<RearrangeSection>) {
			sections = sections.map((s) =>
				s.id === id ? { ...s, ...updates } : s
			);
		},
		removeSection(id: string) {
			sections = sections.filter((s) => s.id !== id);
			if (selectedSectionId === id) selectedSectionId = null;
		},

		// Drawing
		get strokes() { return strokes; },
		set strokes(v: DrawStroke[]) { strokes = v; },
		get currentStroke() { return currentStroke; },
		set currentStroke(v: DrawStroke | null) { currentStroke = v; },
		get strokeColor() { return strokeColor; },
		set strokeColor(v: string) { strokeColor = v; },
		get strokeWidth() { return strokeWidth; },
		set strokeWidth(v: number) { strokeWidth = v; },
		get isDrawing() { return isDrawing; },
		set isDrawing(v: boolean) { isDrawing = v; },
		get strokeCount() { return strokeCount; },

		addStroke(stroke: DrawStroke) {
			strokes = [...strokes, stroke];
		},
		undoStroke() {
			strokes = strokes.slice(0, -1);
		},
		clearStrokes() {
			strokes = [];
		},

		// Wireframe
		get isWireframeMode() { return isWireframeMode; },
		set isWireframeMode(v: boolean) { isWireframeMode = v; },
		get wireframeContext() { return wireframeContext; },
		set wireframeContext(v: string) { wireframeContext = v; },

		// Reset all
		reset() {
			placements = [];
			selectedPlacementId = null;
			paletteSearch = '';
			isPaletteOpen = false;
			sections = [];
			selectedSectionId = null;
			isCapturing = false;
			strokes = [];
			currentStroke = null;
			isDrawing = false;
			isWireframeMode = false;
			wireframeContext = '';
		}
	};
}

export type DesignStore = ReturnType<typeof createDesignStore>;
