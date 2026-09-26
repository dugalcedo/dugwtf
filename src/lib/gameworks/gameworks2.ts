import { v7 } from "uuid";
import { type PositionDirective, getPositionalValue } from "./positioning";
import { createBoundsFunction, type BoundsFn, type BoundsOptions } from "./bounds"

export type ID = string;
export type State = Record<string, any>;
export type FrameFn = (ctx: GameworksFrameContext) => void
export type DrawFn<S extends State> = (obj: GwObject<S>, c: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => void
export type ForEachFn<S extends State> = (obj: GwObject<S>, i: number, arr: GwObject<S>[]) => void
export type SpeedUnit = (
    | 'pps' // pixels per second
)
export type Speed = {
    value: number
    unit?: SpeedUnit
}
export type ControlTrigger = 'keyup' | 'keydown' | 'keypress' | 'hold';
export type KeyFn = (e: KeyboardEvent) => void
export type KeySig = string // "w¦true¦true" means w+ctrl+shift
export type Control = {
    key: string
    trigger: ControlTrigger
    cb: KeyFn
    ctrl?: boolean
    shift?: boolean
    onRelease?: KeyFn
}
export type HandleFramesOpts = {
    frame?: boolean
    draw?: boolean
    move?: boolean
}
export type QuickMovementControls = Record<string /*key*/, ["x"|"y", () => Speed]>

// ========== GAMEWORKS ==========


export type GameworksInit = {
    frame: FrameFn
    w: number
    h: number
    div: HTMLDivElement
}

export type GameworksFrameContext = {
    time: number
    previousTime: number
    delta: number
    fps: number
}

export class Gameworks {
    readonly w: number;
    readonly h: number;
    readonly div: HTMLDivElement;
    #time = -1; get time() { return this.#time }
    #previousTime = -1; get previousTime() { return this.#previousTime }
    #delta = -1; get delta() { return this.#delta }
    #fps = -1; get fps() { return this.#fps }
    get context(): GameworksFrameContext { return {
        time: this.time,
        previousTime: this.previousTime,
        delta: this.delta,
        fps: this.fps
    }}
    readonly frame: FrameFn

    #looping = false; get looping() { return this.#looping }
    #heldKeyRecord: Record<KeySig, Control & { e: KeyboardEvent }> = {}

    constructor(init: GameworksInit) {
        this.frame = init.frame
        this.w = init.w
        this.h = init.h
        this.div = init.div

        this.div.style.width = init.w + 'px'
        this.div.style.height = init.h + 'px'
        this.div.style.position = 'relative'
    }

    start() {
        this.#looping = true
        this.#previousTime = performance.now()
        requestAnimationFrame(this.#loop.bind(this))
    }

    stop() {
        this.#looping = false
    }

    #loop(time: DOMHighResTimeStamp) {
        this.#delta = time - this.#previousTime
        this.#fps = 1000 / this.#delta
        this.#time = time
        this.frame(this.context)
        this.#handleHeldKeys()
        this.#previousTime = time
        if (this.#looping) requestAnimationFrame(this.#loop.bind(this))
    }

    assignKey(control: Control) {
        if (control.trigger === 'hold') {
            return this.#assignKeyHold.bind(this)(control)
        }

        const trigger = control.trigger

        const callback = (e: KeyboardEvent) => {
            if (!_keyIsHeld(control, e)) return
            control.cb(e)
            if (control.onRelease) console.warn("Control.onRelease is only for controls triggered by 'hold'.", control)
        }

        document.addEventListener(trigger, callback)
        return () => document.removeEventListener(trigger, callback)
    }

    #assignKeyHold(control: Control) {
        const keydownCallback = (e: KeyboardEvent) => {
            if (!_keyIsHeld(control, e)) return
            const sig = _keyEventToSig(e)
            this.#heldKeyRecord[sig] = {...control, e}
        }
        
        const keyupCallback = (e: KeyboardEvent) => {
            if (!_keyIsHeld(control, e)) return
            const sig = _keyEventToSig(e)
            delete this.#heldKeyRecord[sig]
            if (control.onRelease) control.onRelease(e)
        }

        document.addEventListener('keydown', keydownCallback)
        document.addEventListener('keyup', keyupCallback)
        return () => {
            document.removeEventListener('keydown', keydownCallback)
            document.removeEventListener('keyup', keyupCallback)
        }
    }

    #handleHeldKeys() {
        for (const sig in this.#heldKeyRecord) {
            const control = this.#heldKeyRecord[sig]
            if (!control) continue
            control.cb(control.e)
        }
    }
}

// ========== OBJECT MANAGER ==========

export type GwObjectManagerInit<S extends State> = {
    gw: Gameworks
    defaults: GwObjectDefaults<S>
    z?: number
}

export type GwObjectDefaults<S extends State> = {
    state: S
    x: number
    y: number
    w: number
    h: number
    z?: number
    xSpeed?: Speed
    ySpeed?: Speed
    frame?: FrameFn
    bounds?: (BoundsFn | BoundsOptions)[]
    draw: DrawFn<S>
}

export class GwObjectManager<S extends State> {
    readonly gw: Gameworks
    #defaults: GwObjectDefaults<S>
    readonly canvas: HTMLCanvasElement
    readonly canvasCtx: CanvasRenderingContext2D
    readonly z: number

    readonly objectZLayers: (Record<ID, GwObject<S>>)[] = []

    #hasChanged = true; get hasChanged() { return this.#hasChanged }
    markAsChanged() { this.#hasChanged = true }
    
    constructor(init: GwObjectManagerInit<S>) {
        this.gw = init.gw
        this.canvas = document.createElement('canvas')!
        this.canvasCtx = this.canvas.getContext('2d')!
        this.#defaults = init.defaults
        this.z = init.z??0

        // style canvas
        this.canvas.height = this.gw.h
        this.canvas.width = this.gw.w
        this.canvas.style.position = 'absolute'
        this.canvas.style.zIndex = this.z.toString()
        this.gw.div.append(this.canvas)
    }

    create(init?: GwObjectInit<S>) {
        const z = init?.z??0;
        let layer = this.objectZLayers[z]
        if (!layer) {
            layer = {}
            this.objectZLayers[z] = layer   
        }

        const obj = new GwObject<S>({
            mgr: this,
            state: init?.state??this.#defaults.state,
            x: init?.x??this.#defaults.x,
            y: init?.y??this.#defaults.y,
            w: init?.w??this.#defaults.w,
            h: init?.h??this.#defaults.h,
            z,
            xSpeed: init?.xSpeed??this.#defaults.xSpeed??{value:0},
            ySpeed: init?.ySpeed??this.#defaults.ySpeed??{value:0},
            frame: init?.frame??this.#defaults.frame,
            draw: init?.draw??this.#defaults.draw,
            bounds: init?.bounds??this.#defaults.bounds
        })

        layer[obj.id] = obj

        return obj
    }

    toArray() {
        return this.objectZLayers.map(layer => Object.values(layer)).flat()
    }

    forEach(cb: ForEachFn<S>) {
        this.toArray().forEach(cb)
    }

    handleFrames(opts: HandleFramesOpts) {
        const context = this.gw.context
        this.forEach((obj, i, arr) => {
            if (opts.move) obj.move()
            if (opts.frame && obj.frame) obj.frame(context)
            if (this.hasChanged && opts.draw && obj.draw) {
                this.canvasCtx.clearRect(0, 0, this.canvas.width, this.canvas.height)
                obj.draw(obj, this.canvas, this.canvasCtx)
            }
        })
    }


}

// ========== OBJECT ==========

export type GwObjectInit<S extends State> = {
    mgr: GwObjectManager<S>
    x: number
    y: number
    w: number
    h: number
    z: number
    xSpeed: Speed
    ySpeed: Speed
    state: S
    frame?: FrameFn
    draw: DrawFn<S>
    bounds?: (BoundsFn | BoundsOptions)[]
}

export class GwObject<S extends State> {
    #id: string; get id() { return this.#id }
    #mgr: GwObjectManager<S>; get mgr() { return this.#mgr }
    x: number
    y: number
    z: number
    w: number
    h: number
    get left() { return this.x }
    set left(n: number) { this.x = n }
    get top() { return this.y }
    set top(n: number) { this.y = n }
    get right() { return this.x + this.w }
    set right(n: number) { this.x = n - this.w }
    get bottom() { return this.y + this.h }
    set bottom(n: number) { this.y = n - this.h }
    xSpeed: Speed
    ySpeed: Speed
    #state: S; get state() { return this.#state }
    readonly draw: DrawFn<S>
    readonly frame?: FrameFn
    #bounds: BoundsFn[] = []; get bounds() { return this.#bounds }
    


    #hasChanged = false; get hasChanged() { return this.#hasChanged }
    markAsChanged() { this.#hasChanged = true }

    constructor(init: GwObjectInit<S>) {
        this.#id = v7()
        this.#mgr = init.mgr
        this.x = init.x
        this.y = init.y
        this.z = init.z
        this.w = init.w
        this.h = init.h
        this.xSpeed = init.xSpeed
        this.ySpeed = init.ySpeed
        this.draw = init.draw
        this.frame = init.frame
        
        // ... bounds ...
        if (init.bounds) for (const fnOrOpts of init.bounds) {
            if (typeof fnOrOpts === 'function') this.#bounds.push(fnOrOpts)
            else this.#bounds.push(createBoundsFunction(this, this.#mgr.canvas, fnOrOpts))
        }

        // ... state proxy ...
        const _this = this
        this.#state = new Proxy(init.state, {
            set(target, p, newValue, receiver) {
                const ok = Reflect.set(target, p, newValue, receiver)
                _this.markAsChanged()
                _this.#mgr.markAsChanged()
                return ok
            },
            deleteProperty() {
                console.warn("state properties cannot be deleted")
                return false
            },
        })
    }

    destroy() {
        const layer = this.#mgr.objectZLayers[this.z]
        if (!layer) return
        delete layer[this.#id]
        this.#mgr.markAsChanged()
    }

    position(pd: PositionDirective) {
        // --- set
        switch (pd.set) {
            case "left":
            case "right":
                this.x = getPositionalValue(this, pd, this.#mgr.canvas)
                break
            case "top":
            case "bottom":
                this.y = getPositionalValue(this, pd, this.#mgr.canvas)
                break
        }
        // --- offset
        if (pd.offsetX) this.x += pd.offsetX
        if (pd.offsetY) this.x += pd.offsetY
        // --- centering
        if (pd.center) switch (pd.center) {
            case "upward":
                this.y -= this.h/2
                break
            case "downward":
                this.y += this.h/2
                break
            case "leftward":
                this.x -= this.w/2
                break
            case "rightward":
                this.x += this.w/2
                break
        }
        // -- translation
        if (pd.translate) switch (pd.translate.direction) {
            case "leftward":
                this.x -= this.w * pd.translate.by
                break
            case "rightward":
                this.x += this.w * pd.translate.by
                break
            case "upward":
                this.y -= this.h * pd.translate.by
                break
            case "downward":
                this.y += this.h * pd.translate.by
                break
        }
    }

    move() { // move object according to its current speed
        this.x += _speedToFramePixels(this.xSpeed, this.#mgr.gw)
        this.y += _speedToFramePixels(this.ySpeed, this.#mgr.gw)
        for (const boundsFn of this.#bounds) {
            boundsFn(this, this.#mgr.canvas)
        }
    }

    ezMovementControls(qc: QuickMovementControls) {
        for (const key in qc) {
            const [xOrY, speedFn] = qc[key as keyof typeof qc]
            
            this.#mgr.gw.assignKey({
                key,
                trigger: 'hold',
                cb: () => {
                    if (xOrY === 'x') this.xSpeed = speedFn()
                    else if (xOrY === 'y') this.ySpeed = speedFn()
                },
                onRelease: () => {
                    if (xOrY === 'x') this.xSpeed = { value: 0 }
                    else if (xOrY === 'y') this.ySpeed = { value: 0 }
                }
            })
        }
    }
}

// ========== HELPERS ==========

function _keyIsHeld(control: Control, e: KeyboardEvent) {
    if (control.key !== e.key.toLowerCase()) return false;
    if (control.ctrl && !e.ctrlKey) return false;
    if (control.shift && !e.shiftKey) return false;
    if (!control.ctrl && e.ctrlKey) return false;
    if (!control.shift && e.shiftKey) return false;
    return true;
}

function _keyEventToSig(e: KeyboardEvent): string {
    return `${e.key.toLowerCase()}¦${e.ctrlKey.toString()}¦${e.shiftKey.toString()}`
}

function _speedToFramePixels(speed: Speed, gw: Gameworks): number {
    switch (speed.unit) {
        case "pps":
        default:
            return speed.value / gw.fps
    }
}