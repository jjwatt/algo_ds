/**
 * Given an array of daily temperatures, returns an array where answer[i] is
 * the number of days to wait after the ith day for a warmer temperature.
 *
 * Pattern: Monotonic Decreasing Stack - O(n) time, O(n) space.
 *
 * @param {readonly number[]} temperatures
 * @returns {number[]}
 */
export function dailyTemperatures(temperatures) {
    const n = temperatures.length;
    /**  @type {number[]} */
    const ans = new Array(n).fill(0);

    /**  @type {number[]} Stores indices of unresolved days */
    const stack = [];

    for (let i = 0; i < n; i++) {
        const temp = temperatures[i];

        // Resolve all colder days currently waiting on the stack.
        while (0 < stack.length && temperatures[stack.at(-1)] < temp) {
            const prevDay = /**  @type {number} */ (stack.pop());
            ans[prevDay] = i - prevDay;
        }

        stack.push(i);
    }
    return ans;
}
