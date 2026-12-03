#!/usr/bin/env python3

# You are given an array of integers nums, there is a sliding window of
# size k which is moving from the very left of the array to the very
# right. You can only see the k numbers in the window. Each time the
# sliding window moves right by one position.
# Return the max sliding window.

# NOTE: This finds the min not the max.

from min_queue import MinQueue, SupportsLe
from typing import Protocol, Self


def sliding_window_min_queue[T: SupportsLe](nums: list[T], k: int) -> list[T]:
    if not nums or k <= 0:
        return []

    q: MinQueue[T] = MinQueue()
    result: list[T] = []

    for i, val in enumerate(nums):
        q.enqueue(val)
        if len(q) > k:
            q.dequeue()
        if i >= k - 1:
            result.append(q.findmin())

    return result
