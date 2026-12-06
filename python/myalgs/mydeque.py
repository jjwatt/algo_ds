import operator
from array import array
from collections.abc import Iterator


class IntDeque:
    _items: array[int]
    _head: int
    _size: int
    _min_capacity: int

    def __init__(self, initial_capacity: int = 16) -> None:
        if initial_capacity < 1:
            raise ValueError("initial_capacity must be a positive integer")
        self._min_capacity = initial_capacity
        self._items: array[int] = array("i", [0] * initial_capacity)
        self._head = 0
        self._size = 0

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._items)

    def _resolve_index(self, index: int) -> int:
        """Normalize negative indices, validate bounds and return physical slot."""
        # operator.index() accepts int and __index__ objects, raiding TypeError on slices/floats.
        idx = operator.index(index)
        if idx < 0:
            idx += self._size
        if not (0 <= idx < self._size):
            raise IndexError("IntDeque index out of range.")
        return (self._head + idx) % len(self._items)

    def __getitem__(self, index: int) -> int:
        """Return item at logical index in O(1) time (supports negative indexing)."""
        return self._items[self._resolve_index(index)]

    def __setitem__(self, index: int, value: int) -> None:
        """Set item at logical index in O(1) time (supports negative indexing)."""
        self._items[self._resolve_index(index)] = value

    def append(self, value: int) -> None:
        """Add an integer to the right side of the deque in amortized O(1) time."""
        if self._size == len(self._items):
            self._resize(len(self._items) * 2)
        tail = (self._head + self._size) % len(self._items)
        self._items[tail] = value
        self._size += 1

    def appendleft(self, value: int) -> None:
        """Add an integer to the left side of the deque in amortized O(1) time."""
        if self._size == len(self._items):
            self._resize(len(self._items) * 2)
        self._head = (self._head - 1) % len(self._items)
        self._items[self._head] = value
        self._size += 1

    def pop(self) -> int:
        """Remove and return an integer from the right side of the deque."""
        if self._size == 0:
            raise IndexError("pop from an empty IntDeque")
        tail = (self._head + self._size - 1) % len(self._items)
        value = self._items[tail]
        self._size -= 1
        self._maybe_shrink()
        return value

    def popleft(self) -> int:
        """Remove and return an integer from the left side of the deque."""
        if self._size == 0:
            raise IndexError("popleft from an empty IntDeque")
        value = self._items[self._head]
        self._head = (self._head + 1) % len(self._items)
        self._size -= 1
        self._maybe_shrink()
        return value

    def peek(self) -> int:
        """Return the rightmost integer without removing it."""
        if self._size == 0:
            raise IndexError("peek from an empty IntDeque")
        return self[-1]

    def peekleft(self) -> int:
        """Return the leftmost integer without removing it."""
        if self._size == 0:
            raise IndexError("peekleft from an empty IntDeque")
        return self[0]

    def __iter__(self) -> Iterator[int]:
        n = len(self._items)
        for i in range(self._size):
            yield self._items[(self._head + i) % n]

    def __repr__(self) -> str:
        return f"{type(self).__name__}({list(self)!r})"

    def _maybe_shrink(self) -> None:
        current_capacity = len(self._items)
        if (
            self._min_capacity < current_capacity
            and self._size <= current_capacity // 4
        ):
            next_capacity = max(self._min_capacity, current_capacity // 2)
            self._resize(next_capacity)

    def _resize(self, new_capacity: int) -> None:
        next_items = array("i", [0] * new_capacity)
        old_capacity = len(self._items)
        for i in range(self._size):
            next_items[i] = self._items[(self._head + i) % old_capacity]
        self._items = next_items
        self._head = 0
