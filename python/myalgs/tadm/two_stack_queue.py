#!/usr/bin/env python3
# A Queue implemented with two stacks
# to study amortized analysis.

from collections import deque
from dataclasses import dataclass
import random

import pytest


class TwoStackQueue[T]:
    def __init__(self) -> None:
        self.in_stack: list[T] = []
        self.out_stack: list[T] = []

    def __len__(self) -> int:
        return len(self.in_stack) + len(self.out_stack)

    def __bool__(self) -> bool:
        return bool(self.in_stack or self.out_stack)

    def enqueue(self, item: T) -> None:
        self.in_stack.append(item)

    def dequeue(self) -> T:
        self.transfer_if_needed()
        if not self.out_stack:
            raise IndexError("dequeue from empty TwoStackQueue")
        return self.out_stack.pop()

    def peek(self) -> T:
        self.transfer_if_needed()
        if not self.out_stack:
            raise IndexError("peek from empty TwoStackQueue")
        return self.out_stack[-1]

    def transfer_if_needed(self) -> None:
        """Pour in_stack into out_stack only when out_stack is empty."""
        if not self.out_stack:
            while self.in_stack:
                self.out_stack.append(self.in_stack.pop())


@dataclass(frozen=True)
class Job:
    job_id: int
    payload: str


def test_basic_fifo_ordering() -> None:
    q = TwoStackQueue[int]()
    assert len(q) == 0
    assert not q

    q.enqueue(10)
    q.enqueue(20)
    q.enqueue(30)

    assert len(q) == 3
    assert bool(q)
    assert q.peek() == 10
    assert q.dequeue() == 10
    assert q.dequeue() == 20
    assert q.dequeue() == 30
    assert len(q) == 0
    assert not q


def test_lazy_transfer_guard_condition() -> None:
    """Verify in_stack does NOT transfer while out_stack still holds elements."""
    q = TwoStackQueue[str]()
    q.enqueue("first")
    q.enqueue("second")

    # First dequeue triggers transfer: out_stack becomes ["second", "first"],
    # then pops "first."
    assert q.dequeue() == "first"
    assert q.in_stack == []
    assert q.out_stack == ["second"]

    # Enqueue new items while "second" is still waiting in out_stack
    q.enqueue("third")
    q.enqueue("fourth")
    assert q.in_stack == ["third", "fourth"]
    assert q.out_stack == ["second"]

    # Dequeuing "second" must NOT prematurely pour "third" and "fourth" on top of in_stack.
    assert q.dequeue() == "second"
    assert q.out_stack == []
    assert q.in_stack == ["third", "fourth"]

    # Now that out_stack is empty, they next dequeue transfers ["third", "fourth"]
    assert q.dequeue() == "third"
    assert q.in_stack == []
    assert q.out_stack == ["fourth"]
    assert q.dequeue() == "fourth"


def test_peek_triggers_transfer_without_consuming() -> None:
    q = TwoStackQueue[int]()
    q.enqueue(1)
    q.enqueue(2)

    assert q.peek() == 1
    assert q.in_stack == []
    assert q.out_stack == [2, 1]
    assert len(q) == 2
    assert q.dequeue() == 1


def test_empty_queue_raises() -> None:
    q = TwoStackQueue[int]()

    with pytest.raises(IndexError):
        q.dequeue()

    with pytest.raises(IndexError):
        q.peek()

    q.enqueue(42)
    assert q.dequeue() == 42

    with pytest.raises(IndexError):
        q.dequeue()


def test_generic_custom_object() -> None:
    q = TwoStackQueue[Job]()
    j1 = Job(1, "parse")
    j2 = Job(2, "compile")
    j3 = Job(3, "link")

    q.enqueue(j1)
    q.enqueue(j2)
    assert q.dequeue() == j1
    q.enqueue(j3)
    assert q.dequeue() == j2
    assert q.dequeue() == j3


def test_randomized_against_deque_oracle() -> None:
    rng = random.Random(2026)
    q = TwoStackQueue[int]()
    oracle: deque[int] = deque()

    for _ in range(2_000):
        # Verify representation invariant at every step:
        # reversed(out_stack) + in_stack == list(oracle)
        assert list(reversed(q.out_stack)) + q.in_stack == list(oracle)
        assert len(q) == len(oracle)

        if not oracle or rng.random() < 0.55:
            val = rng.randint(-100, 100)
            q.enqueue(val)
            oracle.append(val)
        elif rng.random() < 0.3:
            assert q.peek() == oracle[0]
        else:
            assert q.dequeue() == oracle.popleft()
