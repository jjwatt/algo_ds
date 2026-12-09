import { open } from "node:fs/promises";

async function streamFrequencyMap(filePath) {
    const file = await open(filePath);
    const counts = new Map();
    let maxFreq = 0;

    try {
        for await (const line of file.readLines()) {
            const trimmed = line.trim();
            if (trimmed === "") continue;

            const value = BigInt(trimmed);
            const nextFreq = (counts.get(value) ?? 0) + 1;
            counts.set(value, nextFreq);
            if (nextFreq > maxFreq) {
                maxFreq = nextFreq;
            }
        }
    } finally {
        await file.close();
    }
    return { counts, maxFreq };
}

function buildFrequencyBuckets(counts, maxFreq) {
    const buckets = Array.from({ length: maxFreq + 1 }, () => []);
    for (const [value, freq] of counts) {
        buckets[freq].push(value);
    }
    return buckets;
}

function selectByFrequency(buckets, { k = 3, mostCommon = true } = {}) {
    const picked = [];
    const start = mostCommon ? buckets.length - 1 : 1;
    const step = mostCommon ? -1 : 1;
    const hasMore = (freq) => (mostCommon ? 1 <= freq : freq < buckets.length);
    for (let freq = start; hasMore(freq) && picked.length < k; freq += step) {
        for (const val of buckets[freq]) {
            picked.push(val);
            if (picked.length === k) break;
        }
    }
    return picked;
}

async function solve(filePath) {
    const { counts, maxFreq } = await streamFrequencyMap(filePath);
    const buckets = buildFrequencyBuckets(counts, maxFreq);
    const selected_part1 = selectByFrequency(buckets, {
        k: 3,
        mostCommon: true,
    });
    const selected_part2 = selectByFrequency(buckets, {
        k: 3,
        mostCommon: false,
    });
    const product = (values) => values.reduce((acc, n) => acc * n, 1n);
    const part1 = product(selected_part1);
    const part2 = product(selected_part2);
    return { part1, part2 };
}

const { part1, part2 } = await solve("./day1p1_input.txt");
console.log(`Part 1: ${part1.toString()}`);
console.log(`Part 2: ${part2.toString()}`);
