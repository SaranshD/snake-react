import Denque from "denque";

export type Coord = {
    x: number;
    y: number;
}

export const Directions = ["Up", "Right", "Down", "Left"] as const;
export type Direction = typeof Directions[DirIdx];

export const Offsets = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
export type Offset = typeof Offsets[DirIdx];

export type DirIdx = 0 | 1 | 2 | 3;

function coordToKey(c: Coord): `${number},${number}` {
    return `${c.x},${c.y}`;
}
// do not need a keyToCoord in this program
// it's a one-liner statement anyways

class Snake {
    body: Denque<Coord>;
    dir: Direction;

    constructor(head: Coord) {
        this.body = new Denque<Coord>([head]);
        this.dir = "Up";
    }

    validTurn(nextDir: Direction) : boolean {
        // same direction, can be ignored
        if (this.dir === nextDir)
            return false;

        let currDirIdx: DirIdx = 0;
        while (currDirIdx < 4) {
            if (Directions[currDirIdx] !== this.dir) {
                currDirIdx = (currDirIdx + 1) as DirIdx;
            }
            else
                break;
        }
        let nextDirIdx: DirIdx = 0;
        while (nextDirIdx < 4) {
            if (Directions[nextDirIdx] !== nextDir) {
                nextDirIdx = (nextDirIdx + 1) as DirIdx;
            }
            else
                break;
        }
        // turning to opposite direction instantly
        if (Math.abs(nextDirIdx - currDirIdx) === 2) {
            console.log("Invalid turn!");
            return false;
        }

        return true;
    }

    moveSnake(occupied: Set<string>, nextDir: Direction, newHead: Coord, foodEaten: boolean) : void {
        this.dir = nextDir;
        this.body.unshift(newHead);
        occupied.add(coordToKey(newHead));

        if (!foodEaten) {
            const tail: Coord = this.body.pop()!;
            occupied.delete(coordToKey(tail));
        }
    }
}

export interface Food { pos: Coord; }

export type Status = "Active" | "Paused" | "GameOver";

export default class GameState {
    snake: Snake;
    food: Food;
    occupied: Set<string>;
    status: Status;
    score: number;
    readonly width: number;
    readonly height: number;
    readonly cellSz: number;

    // simple helper to coerce coordinate values to corners of the grid
    fitToGrid(pt: Coord) : Coord {
        return {x : Math.floor(pt.x / this.cellSz) * this.cellSz, 
                y : Math.floor(pt.y / this.cellSz) * this.cellSz};
    }

    randomCoord() : Coord {
        let pt : Coord = {x : Math.random() * this.width, y : Math.random() * this.height};

        while (this.occupied.has(coordToKey(this.fitToGrid(pt)))) 
            pt = {x : Math.random() * this.width, y : Math.random() * this.height};

        return this.fitToGrid(pt);
    }

    constructor(widthInput: number, heightInput: number, cellSzInput: number) {
        this.width = widthInput;
        this.height = heightInput;
        this.cellSz = cellSzInput;
        this.status = "Active";
        this.score = 0;

        const head: Coord = {x : Math.floor(this.width / (2 * this.cellSz)) * this.cellSz, 
                             y : Math.floor(this.height / (2 * this.cellSz)) * this.cellSz};
        this.occupied = new Set<string>([coordToKey(head)]);
        this.snake = new Snake(head);
        this.food = {pos : this.randomCoord()};
    }

    // ? means optional parameter 
    updateState(nextDir?: Direction) : void {
        // dumb language for requiring me to add the type assertion
        if (this.status as Status !== "Active") return;

        if (typeof nextDir === 'undefined' || !this.snake.validTurn(nextDir)) {
            nextDir = this.snake.dir;
        }

        let newHead: Coord;
        let x : DirIdx = 0;
        while (Directions[x] != nextDir) {
            x = (x + 1) as DirIdx;
        }

        let off: Offset;
        off = Offsets[x];
        newHead = {x: this.snake.body.peekFront()!.x + off[0] * this.cellSz, 
                   y: this.snake.body.peekFront()!.y + off[1] * this.cellSz};
        if (newHead.x < 0 || newHead.y < 0 || 
            newHead.x >= this.width || newHead.y >= this.height ||
            this.occupied.has(coordToKey(newHead))) 
        {
            this.status = "GameOver";
        }
        else {
            if (newHead.x === this.food.pos.x && newHead.y === this.food.pos.y) {
                this.snake.moveSnake(this.occupied, nextDir, newHead, true);
                console.log("Food consumed!");
                this.food.pos = this.randomCoord();
                ++this.score;
            }
            else {
                this.snake.moveSnake(this.occupied, nextDir, newHead, false);
            }       
        }
    }

    // wip
    saveState() : void {

    }

    reset() : void { 
        this.status = "Active";
        this.score = 0;

        const head: Coord = {x : Math.floor(this.width / (2 * this.cellSz)) * this.cellSz, 
                             y : Math.floor(this.height / (2 * this.cellSz)) * this.cellSz};
        this.occupied = new Set<string>([coordToKey(head)]);
        this.snake = new Snake(head);
        this.food = {pos : this.randomCoord()};
    }
}