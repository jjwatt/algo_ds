import { readFile } from "node:fs/promises";

async function readBarcodes(filePath) {
    const content = await readFile(filePath, "utf8");
    return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function combineBarcodes(barcodes) {
    return barcodes.join("");
}

function isSlotValid(barcode, slot, period) {
    if (barcode.length < slot) return false;
    let knownColor = null;
    for (let i = slot; i < barcode.length; i += period) {
        const color = barcode[i];
        if (color === "?") continue;
        if (knownColor === null) {
            knownColor = color;
        } else if (color !== knownColor) {
            return false;
        }
    }
    return true;
}

function isValidPeriod(barcode, period) {
    for (let slot = 0; slot < period; slot++) {
        const validSlot = isSlotValid(barcode, slot, period);
        if (!validSlot) {
            return false;
        }
    }
    return true;
}

function findMinInstructions(barcode) {
    for (let period = 1; period <= barcode.length; period++) {
        const isValid = isValidPeriod(barcode, period);
        if (isValid) {
            return period;
        }
    }
    throw new Error(`No valid period found for barcode: ${barcode}`);
}

function countTotalInstructions(barcodes) {
    return barcodes.reduce(
        (total, barcode) => total + findMinInstructions(barcode),
        0,
    );
}

const barcodes = await readBarcodes("./day4_input.txt");
console.log("Part 1: ", countTotalInstructions(barcodes));
console.log("Part 2: ", findMinInstructions(barcodes.join("")));
