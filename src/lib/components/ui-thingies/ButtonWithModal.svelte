<script lang="ts">
    import { onMount, type Snippet } from "svelte";
    import type { HTMLAttributes } from "svelte/elements";

    type Props = {
        modal: Snippet
        button: Snippet
        buttonProps: HTMLAttributes<HTMLButtonElement>
    }

    const {
        modal,
        button,
        buttonProps
    }: Props = $props()

    let open = $state(false)

    // --- mount

    const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') open = false
    }
    onMount(() => {
        document.addEventListener('keydown', handleEsc)
        return () => document.removeEventListener('keydown', handleEsc)
    })
</script>

<button {...buttonProps} onclick={() => open = true}>
    {@render button()}
</button>

{#if open}
    <div class="modal-backdrop"
        role="button"
        tabindex="-1"
        onclick={(e) => {
            if (e.target === e.currentTarget) open = false
        }}
        onkeypress={(e) => {
            if (e.target === e.currentTarget) open = false
        }}
    >
        <div class="modal">
            {@render modal()}
        </div>
    </div>
{/if}

<style>
    .modal-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 1000;
        background-color: rgba(0, 0, 0, 0.3);
        display: flex;
        justify-content: center;
        align-items: center;
        backdrop-filter: blur(3px);
    }

    .modal {
        background-color: var(--bg2);
        border-radius: 8px;
    }
</style>