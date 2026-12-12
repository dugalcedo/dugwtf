import { CanvasManager } from "./CanvasManager"
import { FrameManager } from "./FrameManager"
import { type AnyShape } from "./Shape"
import { Controls } from "./Controls"

export type GameInit = {
    canvas: {
        selector: string
        width: number
        height: number
    }
}

export abstract class Game {
    #shapes: AnyShape[] = []
    #moveShapes() {
        for (const shape of this.#shapes) shape.move()
    }

    #fm?: FrameManager
    get fm() { 
        if (!this.#fm) this.#fm = new FrameManager(() => {
            this.#moveShapes()
            this.frame(this.fm)
        })
        return this.#fm
    }

    #canvas: CanvasManager
    get canvas() {
        return this.#canvas.canvas
    }
    get ctx() {
        return this.#canvas.ctx
    }
    get cm() {
        return this.#canvas
    }

    controls = new Controls()

    abstract frame(fm: FrameManager): void;

    abstract registerControls(): void;

    constructor(init: GameInit) {
        const canvas = document.querySelector(init.canvas.selector)
        if ((canvas instanceof HTMLCanvasElement) !== true) throw new Error("Invalid canvas selector.")
        this.#canvas = new CanvasManager(canvas);
        this.canvas.width = init.canvas.width
        this.canvas.height = init.canvas.height
    }

    registerShape(s: AnyShape) {
        this.#shapes.push(s)
    }

    start() {
        this.fm.start()
    }

    stop() {
        this.fm.stop()
    }

}