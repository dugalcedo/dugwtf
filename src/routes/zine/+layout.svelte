<script lang="ts">
    import { type Snippet, onMount } from "svelte";
    import { checkCookie } from "./authStore.svelte";

    onMount(() => {
        checkCookie()
    })

    const { children }: { children: Snippet } = $props()
</script>

<header>

</header>

<main>
    {@render children()}
</main>