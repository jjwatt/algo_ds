#!/usr/bin/env node

const DIRECTIONS = [
    [-1, 0], // up
    [1, 0], // down
    [0, -1], // left
    [0, 1], // right
];

function findStart(grid) {
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (grid[row][col] === "S") {
                return [row, col];
            }
        }
    }
    throw new Error("Could not find Start, 'S' in grid");
}

function getDimensions(grid) {
    return [grid.length, grid[0].length];
}

function getNeighbors(grid, row, col) {
    const neighbors = [];
    const [rows, cols] = getDimensions(grid);
    for (const [dr, dc] of DIRECTIONS) {
        const nextRow = row + dr;
        const nextCol = col + dc;
        if (nextRow < 0 || nextCol < 0 || rows <= nextRow || cols <= nextCol) {
            continue;
        }
        // console.log(`nextRow: ${nextRow}, nextCol: ${nextCol}`);
        if (grid[nextRow][nextCol] === "#") {
            continue;
        }
        neighbors.push([nextRow, nextCol]);
    }
    return neighbors;
}

function findShortestPath(grid) {
    const [startRow, startCol] = findStart(grid);
    const visited = new Set([`${startRow},${startCol}`]);
    const queue = [[startRow, startCol, 0]];
    let head = 0;
    while (head < queue.length) {
        const [row, col, steps] = queue[head++];
        // console.log([row, col, steps]);
        if (grid[row][col] === "E") {
            return steps;
        }
        for (const [nextRow, nextCol] of getNeighbors(grid, row, col)) {
            const key = `${nextRow},${nextCol}`;
            if (!visited.has(key)) {
                visited.add(key);
                queue.push([nextRow, nextCol, steps + 1]);
            }
        }
    }
    return -1;
}

function findShortestPathWithSmash(grid, maxSmashes = 1) {
    const [startRow, startCol] = findStart(grid);
    const startKey = `${startRow},${startCol},${maxSmashes}`;
    // console.log(`visited at start: ${[...visited]}`);
    const parent = new Map([[startKey, null]]);
    const queue = [
        { row: startRow, col: startCol, smashesLeft: maxSmashes, steps: 0 },
    ];
    let head = 0;
    while (head < queue.length) {
        const { row, col, smashesLeft, steps } = queue[head++];
        const currentKey = `${row},${col},${smashesLeft}`;
        // console.log([row, col, steps]);
        if (grid[row][col] === "E") {
            return {
                steps,
                path: reconstructPath(parent, currentKey),
            };
        }
        // console.log([row, col, steps, smashesLeft]);
        for (const [nextRow, nextCol, nextSmashes] of getNeighborsWithSmash(
            grid,
            row,
            col,
            smashesLeft,
        )) {
            const nextKey = `${nextRow},${nextCol},${nextSmashes}`;
            // console.log(`key: ${key}`);
            if (!parent.has(nextKey)) {
                parent.set(nextKey, currentKey);
                queue.push({
                    row: nextRow,
                    col: nextCol,
                    smashesLeft: nextSmashes,
                    steps: steps + 1,
                });
            }
        }
    }
    return null;
}

function getNeighborsWithSmash(grid, row, col, smashesLeft = 0) {
    const neighbors = [];
    const [rows, cols] = getDimensions(grid);
    for (const [dr, dc] of DIRECTIONS) {
        const nextRow = row + dr;
        const nextCol = col + dc;
        if (nextRow < 0 || nextCol < 0 || rows <= nextRow || cols <= nextCol) {
            continue;
        }
        let nextSmashes = smashesLeft;
        // console.log(`nextRow: ${nextRow}, nextCol: ${nextCol}`);
        if (grid[nextRow][nextCol] === "#") {
            if (smashesLeft <= 0) {
                continue;
            } else {
                nextSmashes = smashesLeft - 1;
            }
        }
        neighbors.push([nextRow, nextCol, nextSmashes]);
    }
    return neighbors;
}

function reconstructPath(parent, endKey) {
    const path = [];
    let currentKey = endKey;

    while (currentKey !== null) {
        const [row, col] = currentKey.split(",").map(Number);
        path.push([row, col]);
        currentKey = parent.get(currentKey);
    }
    return path.reverse();
}

const sampleGrids = [];
sampleGrids.push(["S.#....", "#.#.##.", "....#..", ".####E.", "......."]);
// Expected output: 12
// (Going down and under takes 12 steps; going up and over takes 14.)
sampleGrids.push(["S.#....", "#.#.##.", "....#..", ".####E.", "#......"]);
// Expected output: 14
sampleGrids.push(["S##....", "#.#.##.", "....#..", ".####E.", "......."]);
// Expected output: -1

for (const [index, grid] of sampleGrids.entries()) {
    console.log(
        `Part 1: Shortest Path in grid #${index}: ${findShortestPath(grid)}`,
    );
}

const trapGrid = ["S#.#E", ".#.##", "...##"];
// Expected output: 8
// (Smashing (0,1) reaches (0,2) in 2 steps—but leaves you trapped at (0,3)!
//  You have to walk around the bottom to reach (0,2) with your smash intact,
//  then smash (0,3) to reach E in 8 steps.)

const result = findShortestPathWithSmash(trapGrid, 1);

if (result) {
    console.log(`Steps: ${result.steps}`);
    console.log(result.path.map(([r, c]) => `(${r},${c})`).join(" -> "));
} else {
    console.log("No path found");
}

throw new Error("stop");
