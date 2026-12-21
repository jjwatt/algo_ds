import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findAnagrams } from "./lc438_anagrams.js";

describe("findAnagrams (LeetCode 438)", () => {
    it("solves the standard LeetCode examples", () => {
        assert.deepEqual(findAnagrams("cbaebabacd", "abc"), [0, 6]);
        assert.deepEqual(findAnagrams("abab", "ab"), [0, 1, 2]);
    });

    it("handles overlapping matches and repeated characters", () => {
        assert.deepEqual(findAnagrams("aaaaa", "aa"), [0, 1, 2, 3]);
        assert.deepEqual(findAnagrams("baa", "aa"), [1]);
        assert.deepEqual(findAnagrams("abca", "abc"), [0, 1]);
    });

    it("handles full-string matches and single-character patterns", () => {
        assert.deepEqual(findAnagrams("listen", "silent"), [0]);
        assert.deepEqual(findAnagrams("abacaba", "a"), [0, 2, 4, 6]);
    });

    it("returns an empty array when no anagrams exist or inputs are invalid", () => {
        assert.deepEqual(findAnagrams("abcdef", "xyz"), []);
        assert.deepEqual(findAnagrams("ab", "abc"), []);
        assert.deepEqual(findAnagrams("", "a"), []);
        assert.deepEqual(findAnagrams("abc", ""), []);
    });
});
