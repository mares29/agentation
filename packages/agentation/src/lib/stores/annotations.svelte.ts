import type { Annotation } from '../types.js';

export function createAnnotationsStore(initial: Annotation[] = []) {
	let annotations = $state<Annotation[]>(initial);
	let editingId = $state<string | null>(null);
	let pendingAnnotation = $state<Partial<Annotation> | null>(null);

	let count = $derived(annotations.length);
	let feedbackAnnotations = $derived(
		annotations.filter((a) => !a.kind || a.kind === 'feedback')
	);
	let placementAnnotations = $derived(
		annotations.filter((a) => a.kind === 'placement')
	);
	let rearrangeAnnotations = $derived(
		annotations.filter((a) => a.kind === 'rearrange')
	);

	return {
		get annotations() { return annotations; },
		set annotations(v: Annotation[]) { annotations = v; },

		get count() { return count; },
		get feedbackAnnotations() { return feedbackAnnotations; },
		get placementAnnotations() { return placementAnnotations; },
		get rearrangeAnnotations() { return rearrangeAnnotations; },

		get editingId() { return editingId; },
		set editingId(v: string | null) { editingId = v; },

		get pendingAnnotation() { return pendingAnnotation; },
		set pendingAnnotation(v: Partial<Annotation> | null) { pendingAnnotation = v; },

		add(annotation: Annotation) {
			annotations = [...annotations, annotation];
		},

		update(id: string, updates: Partial<Annotation>) {
			annotations = annotations.map((a) =>
				a.id === id ? { ...a, ...updates } : a
			);
		},

		remove(id: string) {
			annotations = annotations.filter((a) => a.id !== id);
		},

		clear() {
			annotations = [];
			editingId = null;
			pendingAnnotation = null;
		},

		getById(id: string): Annotation | undefined {
			return annotations.find((a) => a.id === id);
		},

		reorder(fromIndex: number, toIndex: number) {
			const items = [...annotations];
			const [moved] = items.splice(fromIndex, 1);
			items.splice(toIndex, 0, moved);
			annotations = items;
		}
	};
}

export type AnnotationsStore = ReturnType<typeof createAnnotationsStore>;
