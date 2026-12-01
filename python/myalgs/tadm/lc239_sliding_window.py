#!/usr/bin/env python3

# You are given an array of integers nums, there is a sliding window of
# size k which is moving from the very left of the array to the very
# right. You can only see the k numbers in the window. Each time the
# sliding window moves right by one position.
# Return the max sliding window.

# NOTE: This finds the min not the max.

from collections import deque
from min_queue import MinQueue, SupportsLe
from typing import Protocol, Self


class SupportsGe(Protocol):
    def __le__(self, other: Self, /) -> bool: ...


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


def sliding_window_min_deque[T: SupportsLe](nums: list[T], k: int) -> list[T]:
    if not nums or k <= 0:
        return []

    # Stores indices; nums[dq] is strictly non-decreasing.
    dq: deque[int] = deque()
    result: list[T] = []

    for i, val in enumerate(nums):
        # Evict indices that have fallen out of the left edge of the window.
        while dq and dq[0] <= i - k:
            dq.popleft()

        # Prune back elements dominated by the incoming value.
        while dq and val <= nums[dq[-1]]:
            dq.pop()

        dq.append(i)

        # Front of the deque is always the minimum of the current window.
        if i >= k - 1:
            result.append(nums[dq[0]])

    return result


def sliding_window_max_deque[T: SupportsGe](nums: list[T], k: int) -> list[T]:
    if not nums or k <= 0:
        return []

    dq: deque[int] = deque()
    result: list[T] = []

    for i, val in enumerate(nums):
        # Evict indices that have fallen out of the left edge of the window.
        while dq and dq[0] <= i - k:
            dq.popleft()

        # Prune back elements dominated by the incoming value.
        while dq and val >= nums[dq[-1]]:
            dq.pop()

        dq.append(i)

        # Front of the deque is always the maximum of the current window.
        if i >= k - 1:
            result.append(nums[dq[0]])

    return result
