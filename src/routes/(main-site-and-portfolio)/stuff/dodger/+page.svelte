<script lang="ts">
    import { onMount } from "svelte";
    import { Dodger } from "$lib/gameworks/games/dodger/_dodger";

    onMount(() => {
        const D = new Dodger()
        D.registerControls()
        D.fm.start()

        return () => {
            D.fm.stop()
            D.controls.cleanup()
        }
    })
</script>

<canvas id="dodger"></canvas>

<style>
    canvas {
        border: 1px solid cyan;
    }
</style>