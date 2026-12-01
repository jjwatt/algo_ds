#!/usr/bin/env python3
# *** 3-6
# Suppose you seek to maintain the contents of a refrigerator so as to
# minimize food spoilage. What data structure should you use, and how
# should you use it?

from dataclasses import dataclass, field
from datetime import date
import heapq


@dataclass(order=True, frozen=True)
class FridgeItem:
    expiration_date: date
    _seq: int = field(repr=False)
    name: str = field(compare=False)


class FridgeTracker:
    def __init__(self) -> None:
        self._heap: list[FridgeItem] = []
        self._counter: int = 0

    def __len__(self) -> int:
        return len(self._heap)

    def __bool__(self) -> bool:
        return bool(self._heap)

    def add_item(self, name: str, expiration_date: date) -> None:
        """Insert a food item into the min-heap keyed by expiration_date."""
        entry = FridgeItem(
            expiration_date=expiration_date,
            _seq=self._counter,
            name=name,
        )
        self._counter += 1
        heapq.heappush(self._heap, entry)

    def next_to_expire(self) -> FridgeItem:
        """Peek at the item closest to spoiling without removing it (O(1))."""
        if not self._heap:
            raise IndexError("next_to_expire from empty FridgeTracker")
        return self._heap[0]

    def consume_next(self) -> FridgeItem:
        """Remove and return the item closest to spoiling (O(log n))."""
        if not self._heap:
            raise IndexError("consume_next from empty FridgeTracker")
        return heapq.heappop(self._heap)

    def discard_expired(self, today: date) -> list[FridgeItem]:
        """Remove and return all items strictly expired before 'today'."""
        expired: list[FridgeItem] = []
        while self._heap and self._heap[0].expiration_date < today:
            expired.append(heapq.heappop(self._heap))
        return expired
