<script lang="ts">
	let {
		checked = false,
		label = '',
		disabled = false,
		onchange
	}: {
		checked?: boolean;
		label?: string;
		disabled?: boolean;
		onchange?: (checked: boolean) => void;
	} = $props();

	function handleChange() {
		if (disabled) return;
		onchange?.(!checked);
	}
</script>

<label class="checkbox" class:disabled>
	<button
		type="button"
		role="checkbox"
		aria-checked={checked}
		class="checkbox-box"
		class:checked
		{disabled}
		onclick={handleChange}
	>
		{#if checked}
			<svg width="14" height="14" viewBox="0 0 14 14" fill="none">
				<path
					class="check-path"
					d="M3.9375 7L6.125 9.1875L10.5 4.8125"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		{/if}
	</button>
	{#if label}
		<span class="checkbox-label">{label}</span>
	{/if}
</label>

<style lang="scss">
	.checkbox {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		user-select: none;

		&.disabled {
			opacity: 0.5;
			cursor: not-allowed;
		}
	}

	.checkbox-box {
		all: unset;
		width: 16px;
		height: 16px;
		border-radius: 4px;
		border: 1.5px solid var(--agentation-color-border, rgba(0, 0, 0, 0.2));
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.15s ease;
		cursor: pointer;
		color: white;
		flex-shrink: 0;

		&.checked {
			background: var(--agentation-color-accent, #3b82f6);
			border-color: var(--agentation-color-accent, #3b82f6);
		}

		&:focus-visible {
			outline: 2px solid var(--agentation-color-accent, #3b82f6);
			outline-offset: 2px;
		}
	}

	.check-path {
		stroke-dasharray: 12;
		stroke-dashoffset: 0;
		animation: checkDraw 0.18s ease-out;
	}

	@keyframes checkDraw {
		from { stroke-dashoffset: 12; }
		to { stroke-dashoffset: 0; }
	}

	.checkbox-label {
		font-size: 13px;
		line-height: 1.4;
		color: var(--agentation-color-text, currentColor);
	}
</style>
