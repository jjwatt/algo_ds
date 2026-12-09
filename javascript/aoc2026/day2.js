import { readFile } from "node:fs/promises";

async function readProgram(filePath) {
    const program = await readFile(filePath, "utf8");
    return program.trim();
}

function stepDistance(currentIndex, targetIndex, cycleLength) {
    let distance = (targetIndex - currentIndex + cycleLength) % cycleLength;
    if (distance === 0) {
        distance = cycleLength;
    }
    return distance;
}

function totalDistance(program, cycle, cycleLength) {
    // It starts at "r"
    let currentIndex = cycle.indexOf("r");
    let totalDistance = 0;
    for (const instruction of program) {
        const targetIndex = cycle.indexOf(instruction);
        if (targetIndex === -1) {
            throw new Error(
                `Unknown waypoint color "${instruction} in program`,
            );
        }
        totalDistance += stepDistance(currentIndex, targetIndex, cycleLength);
        currentIndex = targetIndex;
    }
    return totalDistance;
}

async function solve(filePath) {
    const cycle = "roygbv";
    const cycleLength = cycle.length;
    const program = await readProgram(filePath);
    const distance = totalDistance(program, cycle, cycleLength);
    console.log(distance);
}

await solve("./day2_input.txt");
