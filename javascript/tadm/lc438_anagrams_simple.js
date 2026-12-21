const ASCII_LOWER_A = "a".charCodeAt(0);

/**
 * Returns true if all 26 frequency differences are zero.
 * Short-circuits on the first non-zero slot.
 *
 * @param {Int32Array} diff
 * @returns {boolean}
 */
function isAllZero(diff) {
    for (let i = 0; i < 26; i++) {
        if (diff[i] !== 0) return false;
    }
    return true;
}

/**
 * Simpler sliding-window solution without a "nonZero" counter.function
 *
 * Precondition: "s" and "p" contain only lowercase ASCII letters ("a" - "z").
 * Time: O(26 * n) = O(n) | Space: O(1) auxiliary
 *
 * @param {string} s
 * @param {string} p
 * @returns {number[]}
 */
export function findAnagramsSimple(s, p) {
    const n = s.length;
    const m = p.length;
    if (m === 0 || n < m) {
        return [];
    }
    const diff = new Int32Array(26);
    // Seed the initial window s[0..m-1] against p
    for (let i = 0; i < m; i++) {
        diff[s.charCodeAt(i) - ASCII_LOWER_A]++;
        diff[p.charCodeAt(i) - ASCII_LOWER_A]--;
    }
    /**  @type {number[]} */
    const result = [];
    if (isAllZero(diff)) {
        result.push(0);
    }
    // Slide the window: add the right edge, drop the left edge, check the dials
    for (let right = m; right < n; right++) {
        diff[s.charCodeAt(right) - ASCII_LOWER_A]++;
        diff[s.charCodeAt(right - m) - ASCII_LOWER_A]--;

        if (isAllZero(diff)) {
            result.push(right - m + 1);
        }
    }
    return result;
}
