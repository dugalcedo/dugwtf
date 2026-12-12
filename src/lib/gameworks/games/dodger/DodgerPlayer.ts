import { Game } from "$lib/gameworks/Game";
import { Rect } from "$lib/gameworks/Shape";
import * as CFG from './_config'

export class DodgerPlayer extends Rect {
    color = CFG.PLAYER_COLOR_DEFAULT
    game: Game

    constructor(game: Game) {
        super(0, 0, 0, 0)
        this.game = game
        this.w = CFG.PLAYER_WIDTH
        this.h = CFG.PLAYER_HEIGHT
        this.center = [CFG.CANVAS_CENTER_X, CFG.CANVAS_CENTER_Y]
    }

    frame() {
        if (this.left <= this.game.cm.left) this.left = this.game.cm.left;
        if (this.top <= this.game.cm.top) this.top = this.game.cm.top;
        if (this.right >= this.game.cm.right) this.right = this.game.cm.right;
        if (this.bottom >= this.game.cm.bottom) this.bottom = this.game.cm.bottom;
        this.draw(this.game.ctx)
    }
}