export type FrameHandler = (fm: FrameManager) => void;

export class FrameManager {

    #handler: FrameHandler

    #running = false
    get running() { return this.#running }

    #pt: number = -1
    get pt() { return this.#pt }
    #t: number = -1
    get t() { return this.#t }

    get delta() { return this.#t - this.#pt }
    get fps() { return 1000 / this.delta }

    constructor(handler: FrameHandler) {
        this.#handler = handler
    }

    #frame(t: number) {
        if (!this.#running) return;
        this.#t = t;
        this.#handler(this)
        this.#pt = t;
        requestAnimationFrame(this.#frame.bind(this))
    }

    start() {
        this.#running = true
        this.#pt = performance.now()
        requestAnimationFrame(this.#frame.bind(this))
    }

    stop() {
        this.#running = false
    }

}