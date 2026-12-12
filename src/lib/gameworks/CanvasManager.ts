export class CanvasManager {
    canvas: HTMLCanvasElement
    ctx: CanvasRenderingContext2D

    get left() { return 0 }
    get right() { return this.canvas.width }
    get top() { return 0 }
    get bottom() { return this.canvas.height }

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas
        this.ctx = canvas.getContext('2d')!
    }
}