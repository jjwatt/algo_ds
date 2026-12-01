#!/usr/bin/env python3
# MinQueue implemented with 2 MinStacks

import random
from collections import deque
from typing import Protocol, Self

import pytest


class SupportsLe(Protocol):
    def __le__(self, other: Self, /) -> bool: ...


class MinStack[T: SupportsLe]:
    def __init__(self) -> None:
        self._data: list[T] = []
        self._mins: list[T] = []

    def __len__(self) -> int:
        return len(self._data)

    def __bool__(self) -> bool:
        return bool(self._data)

    def push(self, x: T) -> None:
        self._data.append(x)
        if not self._mins or x <= self._mins[-1]:
            self._mins.append(x)

    def pop(self) -> T:
        if not self._data:
            raise IndexError("pop from empty MinStack")
        val = self._data.pop()
        if val <= self._mins[-1]:
            self._mins.pop()
        return val

    def findmin(self) -> T:
        if not self._mins:
            raise IndexError("findmin from empty MinStack")
        return self._mins[-1]


class MinQueue[T: SupportsLe]:
    def __init__(self) -> None:
        self._in_stack: MinStack[T] = MinStack()
        self._out_stack: MinStack[T] = MinStack()

    def __len__(self) -> int:
        return len(self._in_stack) + len(self._out_stack)

    def __bool__(self) -> bool:
        return bool(self._in_stack or self._out_stack)

    def enqueue(self, item: T) -> None:
        self._in_stack.push(item)

    def dequeue(self) -> T:
        self._transfer_if_needed()
        if not self._out_stack:
            raise IndexError("dequeue from empty MinQueue")
        return self._out_stack.pop()

    def findmin(self) -> T:
        if not self:
            raise IndexError("findmin from empty MinQueue")
        if not self._in_stack:
            return self._out_stack.findmin()
        if not self._out_stack:
            return self._in_stack.findmin()

        in_min = self._in_stack.findmin()
        out_min = self._out_stack.findmin()
        return in_min if in_min <= out_min else out_min

    def _transfer_if_needed(self) -> None:
        if not self._out_stack:
            while self._in_stack:
                self._out_stack.push(self._in_stack.pop())


def test_findmin_across_both_stacks() -> None:
    q = MinQueue[int]()

    # Case 1: Only _in_stack is populated.
    q.enqueue(10)
    q.enqueue(4)
    q.enqueue(8)
    assert q.findmin() == 4

    # Dequeue triggers transfer to _out_stack and pops 10. _in_stack is now empty.
    assert q.dequeue() == 10
    # Case 2: Only _out_stack is populated (holds [8, 4])
    assert q.findmin() == 4

    # Case 3a: Both populated, _out_stack holds smaller minimum (4 < 6)
    q.enqueue(6)
    assert q.findmin() == 4

    # Case 3b: Both populated. _in_stack holds smaller minimum (2 < 4)
    q.enqueue(2)
    assert q.findmin() == 2

    # Pop 4 from _out_stack -> 8 remains in _out_stack, 2 in _in_stack
    assert q.dequeue() == 4
    assert q.findmin() == 2

    # Pop 8 from _out_stack -> _out_stack empties, [6, 2] stays in _in_stack.
    assert q.dequeue() == 8
    assert q.findmin() == 2

    # Pop 6 -> transfers [2, 6] to _out_stack, pops 6 -> 2 remains.
    assert q.dequeue() == 6
    assert q.findmin() == 2
    assert q.dequeue() == 2


def test_duplicate_minimums_across_transfer() -> None:
    q = MinQueue[int]()
    q.enqueue(3)
    q.enqueue(5)
    assert q.findmin() == 3

    # Transfer happens on first dequeue? No, enqueue 3 first so one 3 is in _in_stack.
    # Let's place one 3 in _out_stack and one 3 in _in_stack.
    q2 = MinQueue[int]()
    q2.enqueue(3)
    q2.enqueue(7)
    assert q2.dequeue() == 3  # _out_stack now holds [7]
    q2.enqueue(3)  # _in_stack now holds [3]
    assert q2.findmin() == 3

    assert q2.dequeue() == 7  # _out_stack empties, _in_stack holds [3]
    assert q2.findmin() == 3
    assert q2.dequeue() == 3


def test_empty_min_queue_raises() -> None:
    q = MinQueue[str]()
    with pytest.raises(IndexError):
        q.findmin()
    with pytest.raises(IndexError):
        q.dequeue()


def test_randomized_against_deque_oracle() -> None:
    rng = random.Random(31415)
    q = MinQueue[int]()
    oracle: deque[int] = deque()

    for _ in range(2_000):
        if not oracle or rng.random() < 0.55:
            val = rng.randint(-50, 50)
            q.enqueue(val)
            oracle.append(val)
        else:
            assert q.dequeue() == oracle.popleft()

        if oracle:
            assert q.findmin() == min(oracle)
