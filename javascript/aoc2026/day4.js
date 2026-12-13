import { open } from "node:fs/promises";

async function readBarcodes(filePath) {
    const file = await open(filePath);
    const barcodes = [];

    try {
        for await (const line of file.readLines()) {
            const trimmed = line.trim();
            if (trimmed === "") continue;
            barcodes.push(trimmed);
        }
    } finally {
        await file.close();
    }
    return barcodes;
}

function isSlotValid(barcode, slot, period) {}

function isValidPeriod(barcode, period) {}

function findMinInstructions(barcode) {}

function countTotalInstructions(barcodes) {
    const instructionsCount = 0;
    for (const barcode of barcodes) {
        instructionsCount += findMinInstructions(barcode);
    }
    return instructionsCount;
}

async function solvePart1(filePath) {
    const barcodes = await readBarcodes(filePath);
    console.log(barcodes);
    const instructionsCount = countTotalInstructions(barcodes);
}

await solvePart1("./day4p1_sample_input.txt");
