type ControlOptions = {
    ctrl?: boolean
    shift?: boolean
}

type AxisValue = -1 | 0 | 1

type AxisBinding = {
    neg: string[]
    pos: string[]
    value: AxisValue
    fn: (v: AxisValue) => void
}

// KeyboardEvent.code values, so shift/caps/layout don't matter
const DEFAULT_AXES = {
    x: { neg: ['KeyA', 'ArrowLeft'], pos: ['KeyD', 'ArrowRight'] },
    y: { neg: ['KeyW', 'ArrowUp'], pos: ['KeyS', 'ArrowDown'] },
}

export class Controls {

    static #eventMatch(e: KeyboardEvent, key: string, options?: ControlOptions) {
        let shiftMatch = options?.shift ? e.shiftKey : true;
        let ctrlMatch = options?.ctrl ? e.ctrlKey : true;
        return shiftMatch && ctrlMatch && (e.key === key);
    }

    // code -> time pressed
    #held = new Map<string, number>()
    #axes = new Set<AxisBinding>()
    #registeredCallbacks = new Map<(e: any) => void, string>()

    constructor() {
        this.#listen('keydown', (e: KeyboardEvent) => {
            if (this.#isAxisKey(e.code)) e.preventDefault()
            if (e.repeat) return
            this.#held.set(e.code, performance.now())
            this.#updateAxes()
        })
        this.#listen('keyup', (e: KeyboardEvent) => {
            this.#held.delete(e.code)
            this.#updateAxes()
        })
        this.#listen('blur', () => {
            this.#held.clear()
            this.#updateAxes()
        })
    }

    #listen(eventName: string, cb: (e: any) => void) {
        window.addEventListener(eventName, cb)
        this.#registeredCallbacks.set(cb, eventName)
        return () => {
            window.removeEventListener(eventName, cb)
            this.#registeredCallbacks.delete(cb)
        }
    }

    #isAxisKey(code: string) {
        for (const a of this.#axes) {
            if (a.neg.includes(code) || a.pos.includes(code)) return true
        }
        return false
    }

    #anyHeld(codes: string[]) {
        return codes.some(c => this.#held.has(c))
    }

    // both directions held cancels out to 0
    #resolve(a: AxisBinding): AxisValue {
        return (Number(this.#anyHeld(a.pos)) - Number(this.#anyHeld(a.neg))) as AxisValue
    }

    #updateAxes() {
        for (const a of this.#axes) {
            const v = this.#resolve(a)
            if (v === a.value) continue
            a.value = v
            a.fn(v)
        }
    }

    isHeld(code: string) {
        return this.#held.has(code)
    }

    /**
     * Calls fn with -1 / 0 / 1 whenever the axis changes.
     * If both directions are held, they cancel out to 0.
     */
    onAxis(
        axis: keyof typeof DEFAULT_AXES | { neg: string[], pos: string[] },
        fn: (v: AxisValue) => void
    ) {
        const keys = typeof axis === 'string' ? DEFAULT_AXES[axis] : axis
        const binding: AxisBinding = { ...keys, value: 0, fn }
        binding.value = this.#resolve(binding)
        this.#axes.add(binding)
        return () => { this.#axes.delete(binding) }
    }

    // one-off actions (pause, dash, etc.)
    onKeydown(key: string, fn: (e: KeyboardEvent) => void, options?: ControlOptions) {
        return this.#listen('keydown', (e: KeyboardEvent) => {
            if (e.repeat || !Controls.#eventMatch(e, key, options)) return;
            fn(e)
        })
    }

    onKeyup(key: string, fn: (e: KeyboardEvent) => void, options?: ControlOptions) {
        return this.#listen('keyup', (e: KeyboardEvent) => {
            if (!Controls.#eventMatch(e, key, options)) return;
            fn(e)
        })
    }

    cleanup() {
        for (const [cb, eventName] of this.#registeredCallbacks) {
            window.removeEventListener(eventName, cb)
        }
        this.#registeredCallbacks.clear()
        this.#axes.clear()
        this.#held.clear()
    }
}
