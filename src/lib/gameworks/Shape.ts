// ---------- Interfaces ----------

export interface IShape {
    x: number
    y: number
    vx: number
    vy: number
    color: string
    intersectsWith: <T extends Shape>(shape: T) => boolean
}

export interface IRect extends IShape {
    cx: number
    cy: number
    w: number
    h: number
    hw: number
    hh: number
    area: number
    perimeter: number
    hypot: number
    center: [number, number]
    top: number
    right: number
    bottom: number
    left: number
}

export interface ICirc extends IShape {
    r: number
    area: number
    diameter: number
    circumfrence: number
    center: [number, number]
    top: number
    right: number
    bottom: number
    left: number
}

// ---------- Classes ----------

export abstract class Shape implements IShape {
    x: number
    y: number
    vx = 0
    vy = 0
    color = "white"

    constructor(x: number, y: number) {
        this.x = x
        this.y = y
    }

    move() {
        this.x += this.vx
        this.y += this.vy
    }

    abstract intersectsWith<T extends Shape>(s: T): boolean;
}

export class Rect extends Shape implements IRect {
    w: number
    h: number

    get area() { return this.x * this.y }
    get perimeter() { return this.x*2 + this.y*2 }
    get hypot() { return Math.sqrt(this.w**2 + this.h**2) }

    get top() { return this.y }
    get right() { return this.x + this.w }
    get bottom() { return this.y + this.h }
    get left() { return this.x }
    get hw() { return this.w / 2 }
    get hh() { return this.h / 2}
    get cx() { return this.x + this.hw }
    get cy() { return this.y + this.hh }
    get center(): [number, number] { return [this.cx, this.cy] }

    set top(v: number) { this.y = v }
    set right(v: number) { this.x = v - this.w }
    set bottom(v: number) { this.y = v - this.h }
    set left(v: number) { this.x = v }
    set center([x, y]: [number, number]) {
        this.x = x - this.hw
        this.y = y - this.hh
    }

    constructor(x: number, y: number, w: number, h: number) {
        super(x, y)
        this.w = w
        this.h = h
    }

    intersectsWith<T extends Shape>(s: T): boolean {
        if (s instanceof Rect) {
            return (
                (this.right >= s.left && this.left <= s.right)
                && (this.bottom >= s.top && this.top <= s.bottom)
            )
        }
        else if (s instanceof Circ) {
            return circleIntersectsWithRect(s, this)
        }

        else return false
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath()
        ctx.rect(this.x, this.y, this.w, this.h)
        ctx.fillStyle = this.color
        ctx.fill()
    }
}

export class Circ extends Shape implements ICirc {
    r: number

    get area() { return Math.PI * this.r ** 2 }
    get circumfrence() { return 2 * Math.PI * this.r }
    get diameter() { return this.r * 2 }
    get center(): [number, number] { return [this.x, this.y] }

    get top() { return this.y - this.r }
    get right() { return this.x + this.r }
    get bottom() { return this.y + this.r }
    get left() { return this.x - this.r }

    set top(v: number) { this.y = v + this.r }
    set right(v: number) { this.x = v - this.r }
    set bottom(v: number) { this.y = v - this.r }
    set left(v: number) { this.x = v + this.r }
    set center([x, y]: [number, number]) {
        this.x = x
        this.y = y
    }

    constructor(x: number, y: number, r: number) {
        super(x, y)
        this.r = r
    }

    intersectsWith<T extends Shape>(s: T): boolean {
        if (s instanceof Circ) {
            const xDist = Math.abs(s.x - this.x)
            const yDist = Math.abs(s.y - this.y)
            const dist = Math.sqrt(xDist**2 + yDist**2)
            const gap = dist - this.r - s.r;
            return gap <= 0
        }
        else if (s instanceof Rect) {
            return circleIntersectsWithRect(this, s)
        }

        else return false
    }
}

export type AnyShape = (
    | Rect
    | Circ
)


// ---------- Helpers ----------

function circleIntersectsWithRect(circ: Circ, rect: Rect) {
    const closestX = Math.max(rect.left, Math.min(circ.x, rect.right))
    const closestY = Math.max(rect.top, Math.min(circ.y, rect.bottom))
    const dx = circ.x - closestX
    const dy = circ.y - closestY
    return dx * dx + dy * dy < circ.r * circ.r
}