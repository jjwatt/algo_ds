import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    areAnagramsAscii,
    areAnagramsGrapheme,
    areAnagramsSort,
    areAnagramsUnicode,
} from "./anagrams_3_10.js";

const allImplementations = [
    { name: "areAnagramsAscii", fn: areAnagramsAscii, unicode: false },
    { name: "areAnagramsUnicode", fn: areAnagramsUnicode, unicode: true },
    { name: "areAnagramsSort", fn: areAnagramsSort, unicode: true },
    { name: "areAnagramsGrapheme", fn: areAnagramsGrapheme, unicode: true },
];

for (const { name, fn, unicode } of allImplementations) {
    describe(name, () => {
        it("identifies valid lowercase ASCII anagrams", () => {
            assert.equal(fn("silent", "listen"), true);
            assert.equal(fn("incest", "insect"), true);
            assert.equal(fn("", ""), true);
            assert.equal(fn("aabbcc", "abcabc"), true);
        });

        it("rejects non-anagrams of equal and unequal lengths", () => {
            assert.equal(fn("rat", "car"), false);
            assert.equal(fn("aabb", "aaab"), false);
            assert.equal(fn("abc", "ab"), false);
        });

        if (unicode) {
            it("handles multi-byte Unicode and astral emojis safely", () => {
                assert.equal(fn("😀🔥🚀", "🚀😀🔥"), true);
                assert.equal(fn("😀🔥", "😀😀"), false);
                assert.equal(fn("aa", "😀"), false); // Same UTF-16 length (2), different code points
            });
        }
    });
}

describe("areAnagramsGrapheme (canonical equivalence)", () => {
    it("matches composed (NFC) and decomposed (NFD) accented characters", () => {
        const composed = "caf\u00e9"; // 'café' (length 4)
        const decomposed = "e\u0301fac"; // 'éfac' (length 5)

        assert.equal(areAnagramsUnicode(composed, decomposed), false);
        assert.equal(areAnagramsGrapheme(composed, decomposed), true);
    });

    it("keeps ZWJ emoji clusters intact", () => {
        const family = "👨‍👩‍👧‍👦";
        assert.equal(areAnagramsGrapheme(`${family}a`, `a${family}`), true);
    });
});
