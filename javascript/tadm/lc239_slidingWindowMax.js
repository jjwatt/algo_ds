import { Deque } from "./deque.js";

/**
 * Default comparator supporting numbers, strings, bigints and Dates.
 * @template T
 * @param {T} a
 * @param {T} b
 * @returns {boolean} True if a >= b
 */
const defaultIsGreaterOrEqual = (a, b) => a >= b;

/**
 * Computes the maximum value in every contiguous subarray of size k in O(n) time.
 *
 * @template T
 * @param {readonly T[]} nums
 * @param {number} k
 * @param {(a: T, b: T) => boolean} [isGreaterOrEqual] Optional custom comparator (returns True if a >= b).
 * @returns {T[]}
 */
export function slidingWindowMaxDeque(
    nums,
    k,
    isGreaterOrEqual = defaultIsGreaterOrEqual,
) {
    if (nums.length === 0 || k <= 0) {
        return [];
    }

    /** @type {Deque<number>} */
    const dq = new Deque();

    /**  @type {T[]} */
    const result = [];

    for (let i = 0; i < nums.length; i++) {
        const val = nums[i];

        // Evict indices that have fallen out of the left edge of the window.
        while (!dq.isEmpty && dq.peekFront() <= i - k) {
            dq.popFront();
        }

        // Prune back elements dominated by the incoming value.
        while (!dq.isEmpty && isGreaterOrEqual(val, nums[dq.peekBack()])) {
            dq.popBack();
        }

        dq.pushBack(i);

        // Front of the deque is always the maximum of the current window.
        if (i >= k - 1) {
            result.push(nums[dq.peekFront()]);
        }
    }

    return result;
}
