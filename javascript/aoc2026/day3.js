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

function isSquareFromTopEdge(grid, topRow, leftCol, rightCol) {
    if (!(leftCol < rightCol)) {
        return false;
    }
    const side = rightCol - leftCol;
    const bottomRow = topRow + side;
    if (!hasTreeAt(grid, bottomRow, leftCol)) {
        return false;
    }
    if (!hasTreeAt(grid, bottomRow, rightCol)) {
        return false;
    }
    return true;
}

function countSquares(grid) {
    let totalSquares = 0;
    for (let row = 0; row < grid.length; row++) {
        let cols = getTreeColumnsInRow(grid, row);
        // console.log(`cols in row #${row}: ${cols}`);
        if (cols.length < 2) {
            continue;
        }
        for (let i = 0; i < cols.length - 1; i++) {
            for (let j = i + 1; j < cols.length; j++) {
                // console.log(`i: ${i}, j: ${j}`);
                const isSquare = isSquareFromTopEdge(
                    grid,
                    row,
                    cols[i],
                    cols[j],
                );
                if (isSquare) {
                    totalSquares++;
                }
            }
        }
    }
    return totalSquares;
}

// const filePath = "./day3p1_sample_input.txt";
const filePath = "./day3p1_input.txt";
const grid = await readGrid(filePath);
// console.log(grid);
console.log(countSquares(grid));
