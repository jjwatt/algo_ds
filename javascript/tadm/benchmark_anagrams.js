import assert from "node:assert/strict";
import path from "node:path";
import { PerformanceObserver, performance } from "node:perf_hooks";
import { nextTick } from "node:process";
import { setImmediate as nextTickMacro } from "node:timers/promises";
import { findAnagrams } from "./lc438_anagrams.js";
import { findAnagramsSimple } from "./lc438_anagrams_simple.js";

if (typeof globalThis.gc !== "function") {
    console.error("Error: Run this benchmark with --expose-gc:");
    console.error("  node --expose-gc ", path.basename(import.meta.filename));
}

/**  @type {() => void} */
const forceGc = globalThis.gc;

/**
 * Deterministic PRNG (Mulberry32) for reproducible random strings.
 * @param {number} seed
 * @returns {() => number}
 */
function createRng(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * @param {number} len
 * @param {string} alphabet
 * @param {number} seed
 * @returns {string}
 */
function randomString(len, alphabet, seed) {
    const rand = createRng(seed);
    const chars = new Array(len);
    for (let i = 0; i < len; i++) {
        chars[i] = alphabet[Math.floor(rand() * alphabet.length)];
    }
    return chars.join("");
}

// Track GC pauses that happen *only* inside active measurement windows
let recordingGc = false;
let gcCount = 0;
let gcTimeMs = 0;

const gcObserver = new PerformanceObserver((list) => {
    if (!recordingGc) return;
    for (const entry of list.getEntries()) {
        gcCount++;
        gcTimeMs += entry.duration;
    }
});
gcObserver.observe({ entryTypes: ["gc"] });

const N = 200_000;
const WARMUP_RUNS = 5;
const MEASURED_RUNS = 25;

const scenarios = [
    {
        name: "1. Random text (a-z, m=50)",
        s: randomString(N, "abcdefghijklmnopqrstuvwxyz", 42),
        p: randomString(50, "abcdefghijklmnopqrstuvwxyz", 99),
    },
    {
        name: "2. Worst-case near-anagram (y/z only, m=50)",
        s: randomString(N, "yz", 7),
        p: "y".repeat(50),
    },
    {
        name: "3. 100% matches (periodic a-z, m=26)",
        s: "abcdefghijklmnopqrstuvwxyz".repeat(Math.ceil(N / 26)).slice(0, N),
        p: "abcdefghijklmnopqrstuvwxyz",
    },
];

/**
 * Forces a stable heap baseline before measuring allocations.
 */
async function stabilizeHeap() {
    recordingGc = false;
    forceGc();
    forceGc();
    // Drain any queued GC observer entries from the manual collections above.
    await nextTickMacro();
    gcCount = 0;
    gcTimeMs = 0;
}

/**
 * Measures execution time, single-call heap delta, and GC overhead across runs.
 *
 * @param {(s: string, p: string) => number[]} fn
 * @param {string} s
 * @param {string} p
 */
async function measure(fn, s, p) {
    let sink = 0;

    // 1. JIT warmup
    for (let i = 0; i < WARMUP_RUNS; i++) {
        sink += fn(s, p).length;
    }

    // 2. Measure retained allocation of a single call from a clean heap
    await stabilizeHeap();
    const heapBeforeSingle = process.memoryUsage().heapUsed;
    const singleResult = fn(s, p);
    const heapAfterSingle = process.memoryUsage().heapUsed;
    const singleAllocKb = Math.max(
        0,
        (heapAfterSingle - heapBeforeSingle) / 1024,
    );
    sink += singleResult.length;

    // 3. Measure timing + GC pressure across all measured runs
    await stabilizeHeap();
    recordingGc = true;

    /**  @type {number[]} */
    const samples = [];
    for (let i = 0; i < MEASURED_RUNS; i++) {
        const start = performance.now();
        sink += fn(s, p).length;
        samples.push(performance.now() - start);
    }

    // Flush GC events triggered during the loop before turning off recording
    await nextTickMacro();
    recordingGc = false;

    samples.sort((a, b) => a - b);
    const medianMs = samples[Math.floor(samples.length / 2)];

    return {
        medianMs,
        singleAllocKb,
        gcCount,
        gcTimeMs,
        sink,
    };
}

const rows = [];

for (const { name, s, p } of scenarios) {
    const expected = findAnagrams(s, p);
    const actual = findAnagramsSimple(s, p);
    assert.deepEqual(actual, expected, `Mismatch in scenario: ${name}`);

    const nonZeroStats = await measure(findAnagrams, s, p);
    const simpleStats = await measure(findAnagramsSimple, s, p);

    if (nonZeroStats.sink < 0 || simpleStats.sink < 0) {
        throw new Error("unreachable");
    }

    rows.push({
        Scenario: name,
        Matches: expected.length,
        "nonZero (ms)": Number(nonZeroStats.medianMs.toFixed(3)),
        "simple (ms)": Number(simpleStats.medianMs.toFixed(3)),
        "Alloc/call (KB)": `${nonZeroStats.singleAllocKb.toFixed(1)} / ${simpleStats.singleAllocKb.toFixed(1)}`,
        "GC runs (nZ / simp)": `${nonZeroStats.gcCount} / ${simpleStats.gcCount}`,
        "GC time ms (nZ / simp)": `${nonZeroStats.gcTimeMs.toFixed(2)} / ${simpleStats.gcTimeMs.toFixed(2)}`,
    });
}

gcObserver.disconnect();

console.log(
    `Node ${process.version} | N = ${N.toLocaleString()} | ${MEASURED_RUNS} runs per scenario`,
);
console.table(rows);
