import type { FrameManager } from "$lib/gameworks/FrameManager"
import { Game } from "$lib/gameworks/Game";
import { DodgerPlayer } from "./DodgerPlayer";
import * as CFG from './_config'

export class Dodger extends Game {

    player: DodgerPlayer

    constructor() {
        super({ 
            canvas: {
                selector: "canvas#dodger",
                width: CFG.CANVAS_WIDTH,
                height: CFG.CANVAS_HEIGHT
            }
        })

        this.player = new DodgerPlayer(this)
        this.registerShape(this.player)

    }

    frame(fm: FrameManager) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
        this.player.frame()
    }

    registerControls(): void {
        const c = this.controls;

        c.onAxis('x', v => this.player.vx = v * CFG.PLAYER_SPEED_DEFAULT)
        c.onAxis('y', v => this.player.vy = v * CFG.PLAYER_SPEED_DEFAULT)
    }
}

