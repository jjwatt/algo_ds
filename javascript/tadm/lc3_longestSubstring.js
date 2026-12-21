/**
 * Returns the length of the longest substring without repeating characters.
 *
 * @param {string} s
 * @returns {number}
 */
function lengthOfLongestSubstringSet(s) {
    const seen = new Set();
    let left = 0;
    let best = 0;

    for (let right = 0; right < s.length; right++) {
        while (seen.has(s[right])) {
            seen.delete(s[left]);
            left++;
        }
        seen.add(s[right]);
        best = Math.max(best, right - left + 1);
    }
    return best;
}

/**
 * Returns the length of the longest substring without repeating characters (Map version)
 *
 * @param {string} s
 * @returns {number}
 */
function lengthOfLongestSubstringMap(s) {
    const lastSeen = new Map();
    let left = 0;
    let best = 0;

    for (let right = 0; right < s.length; right++) {
        if (lastSeen.has(s[right])) {
            left = Math.max(left, lastSeen.get(s[right]) + 1);
        }
        lastSeen.set(s[right], right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}

export { lengthOfLongestSubstringMap as lengthOfLongestSubstring };
