import { type State, type GwObject } from "./gameworks2"

type XSide = 'left' | 'right'
type YSide = 'top' | 'bottom'
type CanvasSide = `${XSide|YSide} of canvas`
type CanvasXSide = `${XSide} of canvas`
type CanvasYSide = `${YSide} of canvas`
type ObjectSide = `${XSide|YSide} of object`
type ObjectXSide = `${XSide} of object`
type ObjectYSide = `${YSide} of object`
type Offset = number
type Percentage = number
type Centering = 'upward' | 'downward' | 'leftward' | 'rightward'

interface PositionDirective_Base<S extends State = State> {
    set: XSide | YSide
    to: number | CanvasSide | ObjectSide
    offsetX?: Offset
    offsetY?: Offset
    center?: Centering
    translate?: {
        direction: Centering
        by: Percentage
    }
    object?: GwObject<S>
}

interface PositionDirective_Absolute_X<S extends State = State> extends PositionDirective_Base<S> {
    set: XSide
    to: number
    object?: undefined
}

interface PositionDirective_Absolute_Y<S extends State = State> extends PositionDirective_Base<S> {
    set: YSide
    to: number
    object?: undefined
}

interface PositionDirective_CanvasRelative_X<S extends State = State> extends PositionDirective_Base<S> {
    set: XSide
    to: CanvasXSide
    object?: undefined
}

interface PositionDirective_CanvasRelative_Y<S extends State = State> extends PositionDirective_Base<S> {
    set: YSide
    to: CanvasYSide
    object?: undefined
}

interface PositionDirective_ObjectRelative_X<S extends State = State> extends PositionDirective_Base<S> {
    set: XSide
    to: ObjectXSide
    object: GwObject<S>
}

interface PositionDirective_ObjectRelative_Y<S extends State = State> extends PositionDirective_Base<S> {
    set: YSide
    to: ObjectYSide
    object: GwObject<S>
}

type PositionDirective_Absolute = (
    | PositionDirective_Absolute_X
    | PositionDirective_Absolute_Y
)

type PositionDirective_CanvasRelative = (
    | PositionDirective_CanvasRelative_X
    | PositionDirective_CanvasRelative_Y
)

type PositionDirective_ObjectRelative = (
    | PositionDirective_ObjectRelative_X
    | PositionDirective_ObjectRelative_Y
)

export type PositionDirective = (
    | PositionDirective_Absolute
    | PositionDirective_CanvasRelative
    | PositionDirective_ObjectRelative
)

const pdIsCanvasRelative = (pd: PositionDirective): pd is PositionDirective_CanvasRelative => {
    return (
        typeof pd.to === 'string'
        && pd.to.endsWith('of canvas')
    )
}

const pdIsObjectRelative = (pd: PositionDirective): pd is PositionDirective_ObjectRelative => {
    return (
        typeof pd.to === 'string'
        && pd.to.endsWith('of object')
    )
}

const ipd = (pd: PositionDirective) => Number(console.warn('invalid position directive', pd))

export const getPositionalValue = (self: GwObject<any>, pd: PositionDirective, canvas: HTMLCanvasElement): number => {
    if (typeof pd.to === 'number') {
        return getPositionValue_Absolute(self, pd, canvas)
    }
    else if (pdIsCanvasRelative(pd)) {
        return getPositionValue_CanvasRelative(self, pd, canvas)
    }
    else if (pdIsObjectRelative(pd)) {
        return getPositionValue_ObjectRelative(self, pd, canvas)
    }
    else {
        return ipd(pd)
    }
}

const getPositionValue_Absolute = (self: GwObject<State>, pd: PositionDirective_Absolute, canvas: HTMLCanvasElement): number => {
    switch (pd.set) {
        case "left":
            return pd.to
        case "right":
            return pd.to - self.w
        case "top":
            return pd.to
        case "bottom":
            return pd.to - self.h
    }
}

const getPositionValue_CanvasRelative = (self: GwObject<State>, pd: PositionDirective_CanvasRelative, canvas: HTMLCanvasElement): number => {
    switch (pd.set) {
        case "left":
            switch(pd.to) {
                case "left of canvas":
                    return 0
                case "right of canvas":
                    return canvas.width
                default:
                    return ipd(pd)
            }
        case "right":
            switch(pd.to) {
                case "left of canvas":
                    return 0 - self.w
                case "right of canvas":
                    return canvas.width - self.w
                default:
                    return ipd(pd)
            }
        case "top":
            switch(pd.to) {
                case "top of canvas":
                    return 0
                case "bottom of canvas":
                    return canvas.height
                default:
                    return ipd(pd)
            }
        case "bottom":
            switch(pd.to) {
                case "top of canvas":
                    return 0 - self.h
                case "bottom of canvas":
                    return canvas.height - self.h
                default:
                    return ipd(pd)
            }
    }
}

const getPositionValue_ObjectRelative = (self: GwObject<State>, pd: PositionDirective_ObjectRelative, canvas: HTMLCanvasElement): number => {
    switch (pd.set) {
        case "left":
            switch(pd.to) {
                case "left of object":
                    return pd.object.x
                case "right of object":
                    return pd.object.right
                default:
                    return ipd(pd)
            }
        case "right":
            switch(pd.to) {
                case "left of object":
                    return pd.object.x - self.w
                case "right of object":
                    return pd.object.right - self.w
                default:
                    return ipd(pd)
            }
        case "top":
            switch(pd.to) {
                case "top of object":
                    return pd.object.y
                case "bottom of object":
                    return pd.object.bottom
                default:
                    return ipd(pd)
            }
        case "bottom":
            switch(pd.to) {
                case "top of object":
                    return pd.object.y - self.h
                case "bottom of object":
                    return pd.object.bottom - self.h
                default:
                    return ipd(pd)
            }
    }
}
