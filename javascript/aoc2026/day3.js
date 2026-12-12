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

async function solvePart1(filePath) {
    const grid = await readGrid(filePath);
    const squaresCount = countSquares(grid);
    console.log(squaresCount);
    return squaresCount;
}
await solvePart1("./day3p1_input.txt");

function getAllTrees(grid) {
    const trees = [];
    for (const [i, row] of grid.entries()) {
        for (const [j, _] of row.entries()) {
            if (hasTreeAt(grid, i, j)) {
                trees.push({ row: i, col: j });
            }
        }
    }
    return trees;
}

function isSquareFromEdge(grid, a, b) {
    const dr = b.row - a.row;
    const dc = b.col - a.col;
    const c = { row: b.row - dc, col: b.col + dr };
    const d = { row: a.row - dc, col: a.col + dr };
    return hasTreeAt(grid, c.row, c.col) && hasTreeAt(grid, d.row, d.col);
}

function countRotatedSquares(grid) {
    const trees = getAllTrees(grid);
    // console.log(trees);
    let rotatedSquaresCount = 0;
    for (let i = 0; i < trees.length; i++) {
        for (let j = 0; j < trees.length; j++) {
            if (i === j) continue;
            if (isSquareFromEdge(grid, trees[i], trees[j])) {
                rotatedSquaresCount++;
            }
        }
    }
    return Math.trunc(rotatedSquaresCount / 4);
}

async function solvePart2(filePath) {
    const grid = await readGrid(filePath);
    const rotatedSquaresCount = countRotatedSquares(grid);
    console.log(rotatedSquaresCount);
}

// await solvePart2("./day3p2_sample_input.txt");
await solvePart2("./day3p1_input.txt");
