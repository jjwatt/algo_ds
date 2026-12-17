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

throw new Error("stop");
