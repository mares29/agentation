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

	function handleClick() {
		if (disabled) return;
		onchange?.(!checked);
	}
</script>

<label class="switch-wrapper" class:disabled>
	{#if label}
		<span class="switch-label">{label}</span>
	{/if}
	<button
		type="button"
		role="switch"
		aria-checked={checked}
		class="switch"
		class:checked
		{disabled}
		onclick={handleClick}
	>
		<span class="switch-thumb"></span>
	</button>
</label>

<style lang="scss">
	.switch-wrapper {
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

	.switch {
		all: unset;
		position: relative;
		width: 34px;
		height: 20px;
		border-radius: 10px;
		background: var(--agentation-color-switch-off, rgba(0, 0, 0, 0.15));
		transition: background 0.2s ease;
		cursor: pointer;
		flex-shrink: 0;

		&.checked {
			background: var(--agentation-color-accent, #3b82f6);
		}

		&:focus-visible {
			outline: 2px solid var(--agentation-color-accent, #3b82f6);
			outline-offset: 2px;
		}
	}

	.switch-thumb {
		position: absolute;
		top: 2px;
		left: 2px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: white;
		transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
	}

	.checked .switch-thumb {
		transform: translateX(14px);
	}

	.switch-label {
		font-size: 13px;
		line-height: 1.4;
		color: var(--agentation-color-text, currentColor);
	}
</style>
