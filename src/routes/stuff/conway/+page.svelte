<script lang="ts">
    import { onDestroy, onMount } from "svelte";

    class Cell {
        x: number
        y: number
        alive: boolean
        nextAlive = false

        constructor(x: number, y: number, alive: boolean) {
            this.x = x
            this.y = y
            this.alive = alive
        }

        getRowAbove(): Cell[] {
            let y = this.y - 1
            if (y < 0) y = grid.length-1
            else if (y >= grid.length) y = 0
            return grid[y]
        }

        getRowBelow(): Cell[] {
            let y = this.y + 1
            if (y < 0) y = grid.length-1
            else if (y >= grid.length) y = 0
            return grid[y]
        }

        getCellLeft(): Cell {
            const row = grid[this.y]
            let x = this.x - 1
            if (x < 0) x = row.length-1
            else if (x >= row.length) x = 0
            return row[x]
        }

        getCellRight(): Cell {
            const row = grid[this.y]
            let x = this.x + 1
            if (x < 0) x = row.length-1
            else if (x >= row.length) x = 0
            return row[x]
        }

        getCellAbove(): Cell {
            const row = this.getRowAbove()
            return row[this.x]
        }
        
        getCellBelow(): Cell {
            const row = this.getRowBelow()
            return row[this.x]
        }

        countNeighbors(): number {
            let count = 0
            if (this.getCellAbove().alive) count++
            if (this.getCellBelow().alive) count++
            const left = this.getCellLeft()
            const right = this.getCellRight()
            if (left.alive) count++
            if (right.alive) count++
            if (left.getCellAbove().alive) count++
            if (left.getCellBelow().alive) count++
            if (right.getCellAbove().alive) count++
            if (right.getCellBelow().alive) count++
            return count
        }

        assess() {
            const count = this.countNeighbors()
            // alive -> dead
            if (this.alive) {
                if (count > 3 || count < 2) this.nextAlive = false
            }
            // dead -> alive
            else if (count === 3) {
                this.nextAlive = true
            }
        }
    }

    const AMOUNT = 100
    const CANVAS_SIZE = 500
    const CELL_SIZE = CANVAS_SIZE / AMOUNT

    const createGrid = (): Cell[][] => {
        const grid: Cell[][] = []
        for (let y = 0; y < AMOUNT; y++) {
            const row: Cell[] = []
            for (let x = 0; x < AMOUNT; x++) {
                row.push(new Cell(x, y, Math.random() > 0.7))
            }
            grid.push(row)
        }
        return grid
    }

    const grid = createGrid()

    

    let canvas = $state<HTMLCanvasElement>()!
    let intervalId = $state<any>(-1)
        
    onMount(() => {
        canvas.width = CANVAS_SIZE
        canvas.height = CANVAS_SIZE
        const ctx = canvas.getContext('2d')!
        intervalId = setInterval(() => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            for (let y = 0; y < AMOUNT; y++) {
                for (let x = 0; x < AMOUNT; x++) {
                    const cell = grid[y][x]
                    cell.assess()
                }
            }
            for (let y = 0; y < AMOUNT; y++) {
                for (let x = 0; x < AMOUNT; x++) {
                    const cell = grid[y][x]
                    cell.alive = cell.nextAlive
                    ctx.beginPath()
                    ctx.fillStyle = cell.alive ? "white" : "transparent"
                    ctx.rect(x*CELL_SIZE, y*CELL_SIZE, CELL_SIZE, CELL_SIZE)
                    ctx.fill()
                }
            }
        }, 25);
    })

    onDestroy(() => {
        clearInterval(intervalId)
    })

</script>

<canvas bind:this={canvas}></canvas>