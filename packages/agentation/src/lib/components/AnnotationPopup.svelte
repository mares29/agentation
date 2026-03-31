<script lang="ts">
	import { portal } from '../actions/portal.js';
	import { clickOutside } from '../actions/click-outside.js';
	import type { Annotation } from '../types.js';

	let {
		annotation = null,
		position = { x: 0, y: 0 },
		computedStyles = '',
		isEditing = false,
		theme = 'light',
		onsubmit,
		ondelete,
		oncancel
	}: {
		annotation?: Annotation | null;
		position?: { x: number; y: number };
		computedStyles?: string;
		isEditing?: boolean;
		theme?: 'light' | 'dark';
		onsubmit?: (comment: string) => void;
		ondelete?: () => void;
		oncancel?: () => void;
	} = $props();

	let comment = $state(annotation?.comment ?? '');
	let showStyles = $state(false);
	let textarea: HTMLTextAreaElement;
	let animState = $state<'enter' | 'entered' | 'exit'>('enter');
	let shaking = $state(false);

	$effect(() => {
		if (textarea) {
			textarea.focus();
		}
		// Transition to entered state
		const timer = setTimeout(() => {
			animState = 'entered';
		}, 200);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		comment = annotation?.comment ?? '';
	});

	function handleSubmit() {
		const trimmed = comment.trim();
		if (!trimmed && !isEditing) {
			shake();
			return;
		}
		onsubmit?.(trimmed);
	}

	function handleCancel() {
		animState = 'exit';
		setTimeout(() => {
			oncancel?.();
		}, 150);
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSubmit();
		}
		if (e.key === 'Escape') {
			handleCancel();
		}
	}

	function shake() {
		shaking = true;
		setTimeout(() => (shaking = false), 400);
	}

	let popupStyle = $derived(() => {
		const top = Math.min(position.y, window.innerHeight - 300);
		const left = Math.min(position.x, window.innerWidth - 320);
		return `top: ${Math.max(10, top)}px; left: ${Math.max(10, left)}px;`;
	});
</script>

<div use:portal>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="popup-overlay"
		class:dark={theme === 'dark'}
		data-feedback-toolbar
		data-agentation-theme={theme}
	>
		<div
			class="popup"
			class:enter={animState === 'enter'}
			class:entered={animState === 'entered'}
			class:exit={animState === 'exit'}
			class:shaking
			style={popupStyle()}
			use:clickOutside={handleCancel}
			onkeydown={handleKeyDown}
		>
			{#if annotation?.selectedText}
				<div class="selected-text">
					<span class="selected-text-label">Selected:</span>
					<span class="selected-text-value">"{annotation.selectedText}"</span>
				</div>
			{/if}

			<textarea
				bind:this={textarea}
				bind:value={comment}
				placeholder="Add a comment..."
				rows="3"
				class="popup-textarea"
			></textarea>

			{#if computedStyles}
				<div class="styles-section">
					<button
						type="button"
						class="styles-toggle"
						onclick={() => (showStyles = !showStyles)}
					>
						<span class="styles-arrow" class:open={showStyles}>&#9656;</span>
						CSS Styles
					</button>
					{#if showStyles}
						<pre class="styles-content">{computedStyles}</pre>
					{/if}
				</div>
			{/if}

			<div class="popup-actions">
				{#if isEditing && ondelete}
					<button type="button" class="btn btn-delete" onclick={ondelete}>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
							<path
								d="M13.5 4C14.7426 4 15.75 5.00736 15.75 6.25V7H18.5C18.9142 7 19.25 7.33579 19.25 7.75C19.25 8.16421 18.9142 8.5 18.5 8.5H17.9678L17.6328 16.2217C17.61 16.7475 17.5912 17.1861 17.5469 17.543C17.5015 17.9087 17.4225 18.2506 17.2461 18.5723C16.9747 19.0671 16.5579 19.4671 16.0518 19.7168C15.7227 19.8791 15.3772 19.9422 15.0098 19.9717C14.6514 20.0004 14.2126 20 13.6865 20H10.3135C9.78735 20 9.34856 20.0004 8.99023 19.9717C8.62278 19.9422 8.27729 19.8791 7.94824 19.7168C7.44205 19.4671 7.02532 19.0671 6.75391 18.5723C6.57751 18.2506 6.49853 17.9087 6.45312 17.543C6.40883 17.1861 6.39005 16.7475 6.36719 16.2217L6.03223 8.5H5.5C5.08579 8.5 4.75 8.16421 4.75 7.75C4.75 7.33579 5.08579 7 5.5 7H8.25V6.25C8.25 5.00736 9.25736 4 10.5 4H13.5Z"
								fill="currentColor"
							/>
						</svg>
						Delete
					</button>
				{/if}
				<div class="popup-actions-right">
					<button type="button" class="btn btn-cancel" onclick={handleCancel}>
						Cancel
					</button>
					<button type="button" class="btn btn-save" onclick={handleSubmit}>
						{isEditing ? 'Save' : 'Add'}
					</button>
				</div>
			</div>
		</div>
	</div>
</div>

<style lang="scss">
	.popup-overlay {
		position: fixed;
		inset: 0;
		z-index: 2147483646;
		pointer-events: none;
	}

	.popup {
		position: fixed;
		width: 300px;
		background: var(--agentation-color-bg, #fff);
		border: 1px solid var(--agentation-color-border, rgba(0, 0, 0, 0.1));
		border-radius: 10px;
		box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.06);
		padding: 12px;
		pointer-events: all;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
		font-size: 13px;
		color: var(--agentation-color-text, #1a1a1a);

		&.enter {
			animation: popupEnter 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
		}

		&.exit {
			animation: popupExit 0.15s ease forwards;
		}

		&.shaking {
			animation: shake 0.4s ease;
		}
	}

	:global([data-agentation-theme='dark']) .popup {
		background: #1e1e1e;
		border-color: rgba(255, 255, 255, 0.1);
		color: #e5e5e5;
		box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
	}

	.selected-text {
		margin-bottom: 8px;
		padding: 6px 8px;
		background: rgba(0, 0, 0, 0.04);
		border-radius: 6px;
		font-size: 12px;
		line-height: 1.4;
	}

	.selected-text-label {
		opacity: 0.5;
		margin-right: 4px;
	}

	.selected-text-value {
		font-style: italic;
	}

	.popup-textarea {
		all: unset;
		display: block;
		width: 100%;
		box-sizing: border-box;
		min-height: 60px;
		padding: 8px;
		border: 1px solid var(--agentation-color-border, rgba(0, 0, 0, 0.1));
		border-radius: 6px;
		font-size: 13px;
		line-height: 1.5;
		resize: vertical;
		font-family: inherit;
		color: inherit;
		background: transparent;

		&:focus {
			border-color: var(--agentation-color-accent, #3b82f6);
			outline: none;
		}
	}

	.styles-section {
		margin-top: 8px;
	}

	.styles-toggle {
		all: unset;
		cursor: pointer;
		font-size: 12px;
		opacity: 0.6;
		display: flex;
		align-items: center;
		gap: 4px;

		&:hover {
			opacity: 1;
		}
	}

	.styles-arrow {
		display: inline-block;
		transition: transform 0.15s ease;
		font-size: 10px;

		&.open {
			transform: rotate(90deg);
		}
	}

	.styles-content {
		margin-top: 6px;
		padding: 8px;
		background: rgba(0, 0, 0, 0.04);
		border-radius: 6px;
		font-size: 11px;
		line-height: 1.5;
		max-height: 120px;
		overflow-y: auto;
		white-space: pre-wrap;
		word-break: break-all;
		font-family: 'SF Mono', Monaco, Consolas, monospace;
	}

	.popup-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 10px;
		gap: 8px;
	}

	.popup-actions-right {
		display: flex;
		gap: 6px;
		margin-left: auto;
	}

	.btn {
		all: unset;
		padding: 5px 12px;
		border-radius: 6px;
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.15s ease;
		display: inline-flex;
		align-items: center;
		gap: 4px;
	}

	.btn-cancel {
		color: var(--agentation-color-text-secondary, rgba(0, 0, 0, 0.5));

		&:hover {
			background: rgba(0, 0, 0, 0.05);
		}
	}

	.btn-save {
		background: var(--agentation-color-accent, #3b82f6);
		color: white;

		&:hover {
			filter: brightness(1.1);
		}
	}

	.btn-delete {
		color: var(--agentation-color-red, #ef4444);

		&:hover {
			background: rgba(239, 68, 68, 0.1);
		}
	}

	@keyframes popupEnter {
		0% {
			opacity: 0;
			transform: scale(0.9) translateY(8px);
		}
		100% {
			opacity: 1;
			transform: scale(1) translateY(0);
		}
	}

	@keyframes popupExit {
		0% {
			opacity: 1;
			transform: scale(1);
		}
		100% {
			opacity: 0;
			transform: scale(0.95) translateY(4px);
		}
	}

	@keyframes shake {
		10%,
		90% {
			transform: translateX(-1px);
		}
		20%,
		80% {
			transform: translateX(2px);
		}
		30%,
		50%,
		70% {
			transform: translateX(-3px);
		}
		40%,
		60% {
			transform: translateX(3px);
		}
	}
</style>
