import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { lengthOfLongestSubstring } from "./lc3_longestSubstring.js";

describe("lengthOfLongestSubstring (LeetCode 3)", () => {
    it("solves the standard LeetCode examples", () => {
        assert.equal(lengthOfLongestSubstring("abcabcbb"), 3); // "abc"
        assert.equal(lengthOfLongestSubstring("bbbbb"), 1); // "b"
        assert.equal(lengthOfLongestSubstring("pwwkew"), 3); // "wke"
    });

    it("handles empty, single-character, and all-unique strings", () => {
        assert.equal(lengthOfLongestSubstring(""), 0);
        assert.equal(lengthOfLongestSubstring("a"), 1);
        assert.equal(lengthOfLongestSubstring("abcdef"), 6);
    });

    it("never moves the left pointer backward on stale duplicates", () => {
        // Classic trap: when the second 'a' is seen, the first 'a' is already outside the window
        assert.equal(lengthOfLongestSubstring("abba"), 2); // "ab" or "ba"
        assert.equal(lengthOfLongestSubstring("tmmzuxt"), 5); // "mzuxt"
    });

    it("handles spaces and symbols", () => {
        assert.equal(lengthOfLongestSubstring("a b c a"), 3); // "a b" or "b c"
    });
});
