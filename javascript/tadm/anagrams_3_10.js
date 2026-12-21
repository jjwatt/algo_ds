const ASCII_LOWER_A = "a".charCodeAt(0);
const graphemeSegmenter = new Intl.Segmenter(undefined, {
    granularity: "grapheme",
});

/**
 * Direct port: Checks if two lowercase ASCII strings are anagrams.
 * Time: O(n) | Space: O(1) (fixed 26-slot In32Array)
 *
 * Precondition: x and y contain only "a" - "z".
 *
 * @param {string} x
 * @param {string} y
 * @returns {boolean}
 */
export function areAnagramsAscii(x, y) {
    if (x.length !== y.length) return false;

    const counts = new Int32Array(26);

    for (let i = 0; i < x.length; i++) {
        counts[x.charCodeAt(i) - ASCII_LOWER_A]++;
        counts[y.charCodeAt(i) - ASCII_LOWER_A]--;
    }

    return counts.every((c) => c === 0);
}

/**
 * Direct port (with early exit): Checks if two Unicode strings are anagrams
 * at the code-point level using a Map.
 * Time: O(n) expected | Space: O(k) where k is distinct code points
 *
 * @param {string} x
 * @param {string} y
 * @returns {boolean}
 */
export function areAnagramsUnicode(x, y) {
    if (x.length !== y.length) return false;

    /**  @type {Map<string, number>} */
    const counts = new Map();

    for (const ch of x) {
        counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }

    for (const ch of y) {
        const remaining = (counts.get(ch) ?? 0) - 1;
        if (remaining < 0) return false;
        counts.set(ch, remaining);
    }
    return true;
}

/**
 * Alternative 1: Sort-and-compare baseline.
 * Time: O(n log n) | Space: O(n)
 *
 * Useful when you also need a canonical signature key (e.g., grouping anagrams).
 *
 * @param {string} x
 * @param {string} y
 * @returns {boolean}
 */
export function areAnagramsSort(x, y) {
    if (x.length !== y.length) return false;
    return [...x].sort().join("") === [...y].sort().join("");
}

/**
 * Alternative 2: Real-world Unicode (NFC normalization + grapheme clusters).
 * Handles canonically equivalent accents ("café" NFC vs NFD) and ZWJ emojis.
 * Time: O(n) expected | Space: O(k)
 *
 * @param {string} x
 * @param {string} y
 * @returns {boolean}
 */
export function areAnagramsGrapheme(x, y) {
    const normX = x.normalize("NFC");
    const normY = y.normalize("NFC");

    if (normX.length !== normY.length) return false;

    /**  @type {Map<string, number>} */
    const counts = new Map();
    for (const { segment } of graphemeSegmenter.segment(normX)) {
        counts.set(segment, (counts.get(segment) ?? 0) + 1);
    }
    for (const { segment } of graphemeSegmenter.segment(normY)) {
        const remaining = (counts.get(segment) ?? 0) - 1;
        if (remaining < 0) return false;
        counts.set(segment, remaining);
    }
    return true;
}
