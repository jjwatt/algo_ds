import { readFile } from "node:fs/promises";

async function readProgram(filePath) {
    try {
        const program = await readFile(filePath, "utf8");
        return program.trim();
    } catch (err) {
        console.error("Failed to read file:", err);
        throw err;
    }
}

function stepDistance(currentIndex, targetIndex, cycleLength) {
    let distance = (targetIndex - currentIndex + cycleLength) % cycleLength;
    if (distance === 0) {
        distance = cycleLength;
    }
    return distance;
}

function totalDistance(program, colorToIndex, cycleLength) {
    // It starts at "r"
    let currentIndex = colorToIndex.indexOf("r");
    let totalDistance = 0;
    for (let i = 0; i < program.length; i++) {
        const targetIndex = colorToIndex.indexOf(program[i]);
        totalDistance += stepDistance(currentIndex, targetIndex, cycleLength);
        currentIndex = targetIndex;
    }
    return totalDistance;
}

async function solve(filePath) {
    const cycle = "roygbv";
    const cycleLength = cycle.length;
    const program = await readProgram(filePath);
    console.log(program);
    const distance = totalDistance(program, cycle, cycleLength);
    console.log(distance);
}

await solve("./day2_input.txt");
