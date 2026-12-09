import { open } from "node:fs/promises";

async function processFile(filePath) {
    const file = await open(filePath);

    const counts = new Map();
    for await (const line of file.readLines()) {
        const trimmed = line.trim();
        const num = Number.parseInt(trimmed, 10);
        counts.set(num, (counts.get(num) ?? 0) + 1);
    }
    const buckets = Array.from({ length: counts.size + 1 }, () => []);
    for (const [num, freq] of counts) {
        buckets[freq].push(num);
    }
    const result = [];
    for (let freq = buckets.length - 1; freq > 0 && result.length < 3; freq--) {
        for (const num of buckets[freq]) {
            result.push(num);
            if (result.length === 3) {
                console.log(result.reduce((acc, num) => acc * num));
            }
        }
    }
}

processFile("./day1p1_input.txt");
