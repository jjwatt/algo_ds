const ASCII_LOWER_A = 97;

/**
 * Finds the start indices of "p"'s anagrams in "s".
 *
 * Precondition: "s" and "p" contain only lowercase ASCII letters ("a" - "z").
 * Time: O(n) where n = s.length (strictly O(1) work per window slide).
 * Space: O(1) auxiliary (fixed 26-slot Int32Array), excluding output array.
 *
 * @param {string} s
 * @param {string} p
 * @returns {number[]}
 */
export function findAnagrams(s, p) {
    const n = s.length;
    const m = p.length;
    if (m === 0 || n < m) {
        return [];
    }

    // diff[i] = count_in_window(letter) - count_in_p(letter)
    const diff = new Int32Array(26);

    // Seed the initial window s[0..m-1] against p
    for (let i = 0; i < m; i++) {
        diff[s.charCodeAt(i) - ASCII_LOWER_A]++;
        diff[p.charCodeAt(i) - ASCII_LOWER_A]--;
    }

    // Count how many letters currently have a non-zero frequency imbalance
    let nonZero = 0;
    for (let i = 0; i < 26; i++) {
        if (diff[i] !== 0) {
            nonZero++;
        }
    }

    /**  @type {number[]} */
    const result = [];
    if (nonZero === 0) {
        result.push(0);
    }

    // Slide the fixed-size window of length m across s
    for (let right = m; right < n; right++) {
        const inIdx = s.charCodeAt(right) - ASCII_LOWER_A;
        const outIdx = s.charCodeAt(right - m) - ASCII_LOWER_A;

        if (inIdx !== outIdx) {
            // Add incoming character at "right"
            if (diff[inIdx] === 0) nonZero++;
            diff[inIdx]++;
            if (diff[inIdx] === 0) nonZero--;

            // Remove outgoing character at "right - m"
            if (diff[outIdx] === 0) nonZero++;
            diff[outIdx]--;
            if (diff[outIdx] === 0) nonZero--;
        }
        if (nonZero === 0) {
            result.push(right - m + 1);
        }
    }
    return result;
}

const s = "cbaebabacd";
const p = "abc";

const output = findAnagrams(s, p);
console.log(output);
