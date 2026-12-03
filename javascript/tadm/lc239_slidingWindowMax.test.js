import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slidingWindowMaxDeque } from "./lc239_slidingWindowMax.js";

describe("slidingWindowMaxDeque", () => {
    it("computes sliding window maximums for standard integer arrays", () => {
        const nums = [1, 3, -1, -3, 5, 3, 6, 7];
        assert.deepEqual(slidingWindowMaxDeque(nums, 3), [3, 3, 5, 5, 6, 7]);
    });

    it("handles edge cases for empty arrays and non-positive k", () => {
        assert.deepEqual(slidingWindowMaxDeque([], 3), []);
        assert.deepEqual(slidingWindowMaxDeque([1, 2, 3], 0), []);
        assert.deepEqual(slidingWindowMaxDeque([1, 2, 3], -2), []);
    });

    it("handles window size k = 1 and k >= nums.length", () => {
        assert.deepEqual(slidingWindowMaxDeque([4, 2, 9], 1), [4, 2, 9]);
        assert.deepEqual(slidingWindowMaxDeque([4, 2, 9], 3), [9]);
        assert.deepEqual(slidingWindowMaxDeque([4, 2, 9], 5), []);
    });

    it("handles strictly increasing, decreasing, and duplicate values", () => {
        assert.deepEqual(slidingWindowMaxDeque([1, 2, 3, 4, 5], 3), [3, 4, 5]);
        assert.deepEqual(slidingWindowMaxDeque([5, 4, 3, 2, 1], 3), [5, 4, 3]);
        assert.deepEqual(slidingWindowMaxDeque([2, 2, 2, 2], 2), [2, 2, 2]);
    });

    it("handles strings lexographically", () => {
        const words = ["apple", "pear", "banana", "peach"];
        assert.deepEqual(slidingWindowMaxDeque(words, 2), [
            "pear",
            "pear",
            "peach",
        ]);
    });

    it("supports custom objects via comparator", () => {
        const readings = [
            { id: 1, temp: 70 },
            { id: 2, temp: 75 },
            { id: 3, temp: 72 },
            { id: 4, temp: 78 },
        ];
        const maxTemps = slidingWindowMaxDeque(
            readings,
            2,
            (a, b) => a.temp >= b.temp,
        );
        assert.deepEqual(maxTemps, [
            { id: 2, temp: 75 },
            { id: 2, temp: 75 },
            { id: 4, temp: 78 },
        ]);
    });
});
