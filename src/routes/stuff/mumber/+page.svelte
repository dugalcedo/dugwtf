<script lang="ts">
    import { onMount } from "svelte";
    import { Gameworks, GwObjectManager } from "$lib/gameworks/gameworks2";

    let div = $state<HTMLDivElement>()!
    let gw = $state<Gameworks>()!

    // ========== TYPES ==========
    type PlayerState = {
        movementSpeed: number
    }
    
    onMount(() => {
        // ====== GAMEWORKS ======
        gw = new Gameworks({
            w: 600,
            h: 250,
            div,
            frame() {
                playerCanvas.handleFrames({
                    draw: true,
                    frame: true,
                    move: true
                })
            }
        })

        // ====== CANVASES ======
        
        // ... player ...
        const playerCanvas = new GwObjectManager<PlayerState>({
            gw,
            defaults: {
                x: 0,
                y: 0,
                w: 15,
                h: 15,
                draw(p, _c, ctx) {
                    ctx.beginPath()
                    ctx.rect(p.x, p.y, p.w, p.h)
                    ctx.fillStyle = 'white'
                    ctx.fill()
                },
                state: {
                    movementSpeed: 250
                },
                bounds: [{ preset: 'canvas' }]
            }
        })
        const player = playerCanvas.create()
        player.ezMovementControls({
            w: ['y', () => ({ value: -player.state.movementSpeed })],
            s: ['y', () => ({ value: player.state.movementSpeed })],
            a: ['x', () => ({ value: -player.state.movementSpeed })],
            d: ['x', () => ({ value: player.state.movementSpeed })],
        })

        // ... barrier ...
        const barrierCanvas = new GwObjectManager<{}>({
            gw,
            defaults: {
                
            }
        })

        gw.start()
    })
    
</script>

<div id="GAME" bind:this={div}></div>

<style>
    #GAME {
        border: 1px solid lime;
    }
</style>