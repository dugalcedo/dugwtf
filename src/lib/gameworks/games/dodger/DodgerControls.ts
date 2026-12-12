import { Controls } from "$lib/gameworks/Controls";
import { type Dodger } from "./_dodger";
import * as CFG from './_config'

export const controls = new Controls()

export const registerControls = (D: Dodger) => {
    controls.onKeydown('a', () => {
        if (controls.isHeld('d')) D.player.vx = 0;
        D.player.vx = -CFG.PLAYER_SPEED_DEFAULT;
    })
    controls.onKeydown('d', () => {
        if (controls.isHeld('a')) D.player.vx = 0;
        D.player.vx = CFG.PLAYER_SPEED_DEFAULT;
    })
    controls.onKeydown('w', () => {
        if (controls.isHeld('s')) D.player.vy = 0;
        D.player.vy = -CFG.PLAYER_SPEED_DEFAULT;
    })
    controls.onKeydown('s', () => {
        if (controls.isHeld('w')) D.player.vy = 0;
        D.player.vy = CFG.PLAYER_SPEED_DEFAULT;
    })
}