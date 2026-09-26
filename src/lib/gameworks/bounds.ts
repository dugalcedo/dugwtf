import type { GwObject } from "./gameworks2"

export type BoundsPreset = (
    | 'canvas'
)

export type BoundsFn = (obj: GwObject<any>, canvas: HTMLCanvasElement) => void

export type BoundsOptions = {
    preset?: BoundsPreset
    wrapAround?: boolean
}

export function keepObjInsideCanvas(obj: GwObject<any>, canvas: HTMLCanvasElement) {
    if (obj.x < 0) obj.x = 0;
    if (obj.right > canvas.width) obj.right = canvas.width;
    if (obj.y < 0) obj.y = 0;
    if (obj.bottom > canvas.height) obj.bottom = canvas.height;
}

export function createBoundsFunction(obj: GwObject<any>, canvas: HTMLCanvasElement, opts: BoundsOptions): BoundsFn {
    switch (opts.preset) {
        case 'canvas':
            return (obj, canvas) => keepObjInsideCanvas(obj, canvas)
    }

    return () => {}
}