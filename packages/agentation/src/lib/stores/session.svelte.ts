import type { Session, Annotation } from '../types.js';

export type SyncStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export function createSessionStore() {
	let sessionId = $state<string | null>(null);
	let session = $state<Session | null>(null);
	let syncStatus = $state<SyncStatus>('disconnected');
	let lastSyncError = $state<string | null>(null);
	let serverUrl = $state('http://localhost:4747');
	let eventSource = $state<EventSource | null>(null);

	let isConnected = $derived(syncStatus === 'connected');
	let hasSession = $derived(sessionId !== null);

	return {
		get sessionId() { return sessionId; },
		set sessionId(v: string | null) { sessionId = v; },

		get session() { return session; },
		set session(v: Session | null) { session = v; },

		get syncStatus() { return syncStatus; },
		set syncStatus(v: SyncStatus) { syncStatus = v; },

		get lastSyncError() { return lastSyncError; },
		set lastSyncError(v: string | null) { lastSyncError = v; },

		get serverUrl() { return serverUrl; },
		set serverUrl(v: string) { serverUrl = v; },

		get isConnected() { return isConnected; },
		get hasSession() { return hasSession; },

		get eventSource() { return eventSource; },
		set eventSource(v: EventSource | null) { eventSource = v; },

		async createSession(url: string): Promise<Session | null> {
			try {
				syncStatus = 'connecting';
				const res = await fetch(`${serverUrl}/sessions`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ url })
				});
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				const data = await res.json();
				session = data;
				sessionId = data.id;
				syncStatus = 'connected';
				return data;
			} catch (err) {
				lastSyncError = err instanceof Error ? err.message : 'Unknown error';
				syncStatus = 'error';
				return null;
			}
		},

		async syncAnnotation(annotation: Annotation): Promise<boolean> {
			if (!sessionId) return false;
			try {
				const res = await fetch(`${serverUrl}/annotations`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ ...annotation, sessionId })
				});
				return res.ok;
			} catch {
				return false;
			}
		},

		async deleteAnnotation(annotationId: string): Promise<boolean> {
			try {
				const res = await fetch(`${serverUrl}/annotations/${annotationId}`, {
					method: 'DELETE'
				});
				return res.ok;
			} catch {
				return false;
			}
		},

		connectSSE(onAnnotationUpdate?: (annotation: Annotation) => void) {
			if (!sessionId || eventSource) return;

			const es = new EventSource(`${serverUrl}/sessions/${sessionId}/events`);
			es.onmessage = (event) => {
				try {
					const data = JSON.parse(event.data);
					if (data.type === 'annotation.updated' && onAnnotationUpdate) {
						onAnnotationUpdate(data.annotation);
					}
				} catch {
					// ignore parse errors
				}
			};
			es.onerror = () => {
				syncStatus = 'error';
			};
			es.onopen = () => {
				syncStatus = 'connected';
			};
			eventSource = es;
		},

		disconnectSSE() {
			if (eventSource) {
				eventSource.close();
				eventSource = null;
			}
			syncStatus = 'disconnected';
		},

		reset() {
			if (eventSource) {
				eventSource.close();
				eventSource = null;
			}
			sessionId = null;
			session = null;
			syncStatus = 'disconnected';
			lastSyncError = null;
		}
	};
}

export type SessionStore = ReturnType<typeof createSessionStore>;
