import { open } from "node:fs/promises";

async function readGrid(filePath) {
    const file = await open(filePath);
    const grid = [];

    try {
        for await (const line of file.readLines()) {
            const trimmed = line.trim();
            if (trimmed === "") continue;

            const row = [...trimmed];
            grid.push(row);
        }
    } finally {
        await file.close();
    }
    return grid;
}

function hasTreeAt(grid, row, col) {
    if (row < 0 || grid.length <= row) {
        return false;
    }
    const targetRow = grid[row];
    if (col < 0 || targetRow.length <= col) {
        return false;
    }
    return targetRow[col] === "#";
}

function getTreeColumnsInRow(grid, row) {
    let cols = [];
    for (let i = 0; i < grid[row].length; i++) {
        if (hasTreeAt(grid, row, i)) {
            cols.push(i);
        }
    }
    return cols;
}

function isSquareFromTopEdge(grid, topRow, leftCol, rightCol) {}

function countSquares(grid) {}

const filePath = "./day3p1_sample_input.txt";
const grid = await readGrid(filePath);
console.log(grid);

for (let i = 0; i < grid.length; i++) {
    console.log(getTreeColumnsInRow(grid, i));
}
