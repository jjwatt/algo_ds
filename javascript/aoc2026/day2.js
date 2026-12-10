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

async function solvePart1(filePath) {
    const cycle = "roygbv";
    const cycleLength = cycle.length;
    const program = await readProgram(filePath);
    const distance = totalDistance(program, cycle, cycleLength);
    console.log(distance);
}

await solvePart1("./day2_input.txt");

function countInstructions(program) {
    const counts = new Map();
    for (const instruction of program) {
        counts.set(instruction, (counts.get(instruction) ?? 0) + 1);
    }
    return counts;
}

function pickFurthestInstruction(
    currentIndex,
    remainingCounts,
    cycle,
    cycleLength,
) {
    let maxDistance = 0;
    let winningIndex = null;
    for (const [instruction, count] of remainingCounts) {
        if (count > 0) {
            const targetIndex = cycle.indexOf(instruction);
            const distance = stepDistance(
                currentIndex,
                targetIndex,
                cycleLength,
            );
            if (maxDistance < distance) {
                maxDistance = distance;
                winningIndex = targetIndex;
            }
        }
    }
    const winningInstruction = cycle[winningIndex];
    return { winningInstruction, maxDistance };
}

function greedyDistance(program, cycle, cycleLength) {
    const firstIndex = cycle.indexOf("r");
    let totalDistance = 0;
    const instructionCounts = countInstructions(program);
    let currentIndex = firstIndex;
    for (let i = 0; i < program.length; i++) {
        let { winningInstruction, maxDistance } = pickFurthestInstruction(
            currentIndex,
            instructionCounts,
            cycle,
            cycleLength,
        );
        instructionCounts.set(
            winningInstruction,
            instructionCounts.get(winningInstruction) - 1,
        );
        totalDistance += maxDistance;
        currentIndex = cycle.indexOf(winningInstruction);
    }
    return totalDistance;
}

async function solvePart2(filePath) {
    const cycle = "roygbv";
    const cycleLength = cycle.length;
    const program = await readProgram(filePath);
    const totalDistance = greedyDistance(program, cycle, cycleLength);
    console.log(totalDistance);
}

await solvePart2("./day2_input.txt");
