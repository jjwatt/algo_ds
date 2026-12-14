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

function combineBarcodes(barcodes) {
    return barcodes.join("");
}

function isSlotValid(barcode, slot, period) {
    if (!(slot <= barcode.length)) {
        return false;
    }
    let knownColor = null;
    for (let i = slot; i < barcode.length; i += period) {
        if (barcode[i] === "?") {
            continue;
        }
        if (knownColor === null) {
            knownColor = barcode[i];
        } else {
            if (barcode[i] != knownColor) {
                return false;
            }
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
    for (let i = 1; i < barcode.length + 1; i++) {
        const period = i;
        const isValid = isValidPeriod(barcode, period);
        // console.log(
        //     `barcode: ${barcode}, period: ${period}, valid: ${isValid}`,
        // );
        if (isValid) {
            return period;
        }
    }
    throw new Error("Didn't find valid period.");
}

function countTotalInstructions(barcodes) {
    let instructionsCount = 0;
    for (const barcode of barcodes) {
        instructionsCount += findMinInstructions(barcode);
    }
    return instructionsCount;
}

async function solvePart1(filePath) {
    const barcodes = await readBarcodes(filePath);
    // console.log(barcodes);
    // console.log(isValidPeriod("rgbrgbrgb", 3));
    // const minInstructions = findMinInstructions("bbr?y");
    // console.log(`minInstructions: ${minInstructions}`);
    const totalInstructions = countTotalInstructions(barcodes);
    console.log(`totalInstructions: ${totalInstructions}`);
}

// await solvePart1("./day4p1_sample_input.txt");
await solvePart1("./day4_input.txt");

async function solvePart2(filePath) {
    const barcodes = await readBarcodes(filePath);
    const longBarcode = combineBarcodes(barcodes);
    const instructionsCount = findMinInstructions(longBarcode);
    console.log(`instructionsCount: ${instructionsCount}`);
}

await solvePart2("./day4_input.txt");
