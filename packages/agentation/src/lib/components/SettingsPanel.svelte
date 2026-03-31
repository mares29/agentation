<script lang="ts">
	import Checkbox from './Checkbox.svelte';
	import Switch from './Switch.svelte';
	import HelpTooltip from './HelpTooltip.svelte';
	import { clickOutside } from '../actions/click-outside.js';

	type OutputDetailLevel = 'compact' | 'standard' | 'detailed' | 'forensic';

	let {
		visible = false,
		theme = 'light',
		outputDetail = 'standard',
		autoClearAfterCopy = false,
		blockInteractions = true,
		markerColorId = 'blue',
		webhookUrl = '',
		webhooksEnabled = true,
		serverUrl = 'http://localhost:4747',
		mcpConnected = false,
		onclose,
		onchange
	}: {
		visible?: boolean;
		theme?: 'light' | 'dark';
		outputDetail?: OutputDetailLevel;
		autoClearAfterCopy?: boolean;
		blockInteractions?: boolean;
		markerColorId?: string;
		webhookUrl?: string;
		webhooksEnabled?: boolean;
		serverUrl?: string;
		mcpConnected?: boolean;
		onclose?: () => void;
		onchange?: (key: string, value: unknown) => void;
	} = $props();

	let page = $state<'main' | 'automations'>('main');

	const COLOR_OPTIONS = [
		{ id: 'indigo', label: 'Indigo', srgb: '#6155F5' },
		{ id: 'blue', label: 'Blue', srgb: '#0088FF' },
		{ id: 'cyan', label: 'Cyan', srgb: '#00C3D0' },
		{ id: 'green', label: 'Green', srgb: '#34C759' },
		{ id: 'yellow', label: 'Yellow', srgb: '#FFCC00' },
		{ id: 'orange', label: 'Orange', srgb: '#FF8D28' },
		{ id: 'red', label: 'Red', srgb: '#FF383C' }
	];

	const DETAIL_LEVELS: { value: OutputDetailLevel; label: string; desc: string }[] = [
		{ value: 'compact', label: 'Compact', desc: 'Element name + comment only' },
		{ value: 'standard', label: 'Standard', desc: 'Adds CSS classes and nearby text' },
		{ value: 'detailed', label: 'Detailed', desc: 'Adds full path and accessibility info' },
		{ value: 'forensic', label: 'Forensic', desc: 'Adds computed styles and all metadata' }
	];

	function emit(key: string, value: unknown) {
		onchange?.(key, value);
	}
</script>

{#if visible}
	<div
		class="settings-panel"
		class:dark={theme === 'dark'}
		data-agentation-theme={theme}
		data-feedback-toolbar
		use:clickOutside={() => onclose?.()}
	>
		{#if page === 'main'}
			<div class="panel-header">
				<h3 class="panel-title">Settings</h3>
				<button type="button" class="close-btn" onclick={() => onclose?.()}>
					<svg width="14" height="14" viewBox="0 0 16 16" fill="none">
						<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
					</svg>
				</button>
			</div>

			<div class="panel-section">
				<label class="section-label">Output Detail</label>
				<div class="detail-options">
					{#each DETAIL_LEVELS as level}
						<button
							type="button"
							class="detail-btn"
							class:active={outputDetail === level.value}
							onclick={() => emit('outputDetail', level.value)}
							title={level.desc}
						>
							{level.label}
						</button>
					{/each}
				</div>
			</div>

			<div class="panel-section">
				<label class="section-label">Marker Color</label>
				<div class="color-options">
					{#each COLOR_OPTIONS as color}
						<button
							type="button"
							class="color-btn"
							class:active={markerColorId === color.id}
							style="background-color: {color.srgb}"
							onclick={() => emit('markerColorId', color.id)}
							title={color.label}
						></button>
					{/each}
				</div>
			</div>

			<div class="panel-section">
				<div class="setting-row">
					<span>Block page interactions</span>
					<Switch
						checked={blockInteractions}
						onchange={(v) => emit('blockInteractions', v)}
					/>
				</div>
				<div class="setting-row">
					<span>Auto-clear after copy</span>
					<Switch
						checked={autoClearAfterCopy}
						onchange={(v) => emit('autoClearAfterCopy', v)}
					/>
				</div>
			</div>

			<div class="panel-divider"></div>

			<button
				type="button"
				class="nav-btn"
				onclick={() => (page = 'automations')}
			>
				Automations
				<svg width="14" height="14" viewBox="0 0 16 16" fill="none">
					<path d="M8.5 11.5L12 8L8.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>

		{:else if page === 'automations'}
			<div class="panel-header">
				<button type="button" class="back-btn" onclick={() => (page = 'main')}>
					<svg width="14" height="14" viewBox="0 0 16 16" fill="none">
						<path d="M8.5 3.5L4 8L8.5 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</button>
				<h3 class="panel-title">Automations</h3>
				<button type="button" class="close-btn" onclick={() => onclose?.()}>
					<svg width="14" height="14" viewBox="0 0 16 16" fill="none">
						<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
					</svg>
				</button>
			</div>

			<div class="panel-section">
				<div class="mcp-status">
					<span class="mcp-dot" class:connected={mcpConnected}></span>
					<span>MCP Server: {mcpConnected ? 'Connected' : 'Disconnected'}</span>
				</div>
				<div class="server-url">
					<label class="section-label">Server URL</label>
					<input
						type="text"
						class="text-input"
						value={serverUrl}
						onchange={(e) => emit('serverUrl', e.currentTarget.value)}
					/>
				</div>
			</div>

			<div class="panel-section">
				<div class="setting-row">
					<span>Webhooks enabled</span>
					<Switch
						checked={webhooksEnabled}
						onchange={(v) => emit('webhooksEnabled', v)}
					/>
				</div>
				{#if webhooksEnabled}
					<div class="webhook-url">
						<label class="section-label">Webhook URL</label>
						<input
							type="text"
							class="text-input"
							placeholder="https://..."
							value={webhookUrl}
							onchange={(e) => emit('webhookUrl', e.currentTarget.value)}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style lang="scss">
	.settings-panel {
		position: absolute;
		bottom: calc(100% + 8px);
		right: 0;
		width: 280px;
		background: var(--agentation-color-bg, #fff);
		border: 1px solid var(--agentation-color-border, rgba(0, 0, 0, 0.1));
		border-radius: 12px;
		box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
		padding: 12px;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
		font-size: 13px;
		color: var(--agentation-color-text, #1a1a1a);
		animation: panelIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
		z-index: 10;

		&.dark {
			background: #1e1e1e;
			border-color: rgba(255, 255, 255, 0.1);
			color: #e5e5e5;
		}
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 12px;
	}

	.panel-title {
		font-size: 14px;
		font-weight: 600;
		margin: 0;
		flex: 1;
	}

	.close-btn,
	.back-btn {
		all: unset;
		cursor: pointer;
		padding: 4px;
		border-radius: 4px;
		display: flex;
		align-items: center;
		opacity: 0.5;
		transition: opacity 0.15s;

		&:hover {
			opacity: 1;
		}
	}

	.back-btn {
		margin-right: 8px;
	}

	.panel-section {
		margin-bottom: 12px;
	}

	.section-label {
		display: block;
		font-size: 11px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.5px;
		opacity: 0.5;
		margin-bottom: 6px;
	}

	.detail-options {
		display: flex;
		gap: 4px;
	}

	.detail-btn {
		all: unset;
		padding: 4px 8px;
		border-radius: 6px;
		font-size: 12px;
		cursor: pointer;
		transition: all 0.15s;
		background: rgba(0, 0, 0, 0.04);

		&:hover {
			background: rgba(0, 0, 0, 0.08);
		}

		&.active {
			background: var(--agentation-color-accent, #3b82f6);
			color: white;
		}
	}

	.color-options {
		display: flex;
		gap: 6px;
	}

	.color-btn {
		all: unset;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		cursor: pointer;
		transition: transform 0.15s, box-shadow 0.15s;

		&:hover {
			transform: scale(1.15);
		}

		&.active {
			box-shadow: 0 0 0 2px var(--agentation-color-bg, #fff), 0 0 0 4px currentColor;
			transform: scale(1.1);
		}
	}

	.setting-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 4px 0;
	}

	.panel-divider {
		height: 1px;
		background: var(--agentation-color-border, rgba(0, 0, 0, 0.08));
		margin: 8px -12px;
	}

	.nav-btn {
		all: unset;
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		padding: 6px 0;
		cursor: pointer;
		opacity: 0.7;
		transition: opacity 0.15s;

		&:hover {
			opacity: 1;
		}
	}

	.mcp-status {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 10px;
	}

	.mcp-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--agentation-color-red, #ef4444);

		&.connected {
			background: var(--agentation-color-green, #34C759);
			animation: mcpPulse 2s ease infinite;
		}
	}

	.text-input {
		all: unset;
		display: block;
		width: 100%;
		box-sizing: border-box;
		padding: 6px 8px;
		border: 1px solid var(--agentation-color-border, rgba(0, 0, 0, 0.1));
		border-radius: 6px;
		font-size: 12px;
		font-family: 'SF Mono', Monaco, Consolas, monospace;
		color: inherit;
		background: transparent;

		&:focus {
			border-color: var(--agentation-color-accent, #3b82f6);
		}
	}

	.webhook-url {
		margin-top: 8px;
	}

	@keyframes panelIn {
		0% {
			opacity: 0;
			transform: translateY(4px) scale(0.97);
		}
		100% {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@keyframes mcpPulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}
</style>
