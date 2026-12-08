import operator
from array import array
from collections.abc import Iterable, Iterator, MutableSequence


class IntDeque(MutableSequence[int]):
    _items: array[int]
    _head: int
    _size: int
    _min_capacity: int

    def __init__(
        self, iterable: Iterable[int] = (), *, initial_capacity: int = 16
    ) -> None:
        if initial_capacity < 1:
            raise ValueError("initial_capacity must be a positive integer")
        self._min_capacity = initial_capacity
        self._items: array[int] = array("i", [0] * initial_capacity)
        self._head = 0
        self._size = 0
        self.extend(iterable)

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._items)

    def _normalize_index(self, index: int) -> int:
        """Normalize negative indices, validate bounds and return physical slot."""
        # operator.index() accepts int and __index__ objects, raiding TypeError on slices/floats.
        idx = operator.index(index)
        if idx < 0:
            idx += self._size
        if not (0 <= idx < self._size):
            raise IndexError("IntDeque index out of range.")
        return idx

    def _physical_slot(self, logical_index: int) -> int:
        return (self._head + logical_index) % len(self._items)

    def __getitem__(self, index: int) -> int:  # ty: ignore[invalid-method-override]
        """Return item at logical index in O(1) time (supports negative indexing)."""
        idx = self._normalize_index(index)
        return self._items[self._physical_slot(idx)]

    def __setitem__(self, index: int, value: int) -> None:  # ty: ignore[invalid-method-override]
        """Set item at logical index in O(1) time (supports negative indexing)."""
        idx = self._normalize_index(index)
        self._items[self._physical_slot(idx)] = value

    def __delitem__(self, index: int) -> None:  # ty: ignore[invalid-method-override]
        idx = self._normalize_index(index)
        if idx == 0:
            self.popleft()
            return
        if idx == self._size - 1:
            self.pop()
            return

        n = len(self._items)
        if idx < self._size // 2:
            # Shift left prefix rightward by 1 and advance _head
            for i in range(idx, 0, -1):
                self._items[self._physical_slot(i)] = self._items[
                    self._physical_slot(i - 1)
                ]
            self._head = self._physical_slot(1)
        else:
            # Shift right suffix leftward by 1
            for i in range(idx, self._size - 1):
                self._items[self._physical_slot(i)] = self._items[
                    self._physical_slot(i + 1)
                ]

        self._size -= 1
        self._maybe_shrink()

    def insert(self, index: int, value: int) -> None:
        """Inserts value before logical index (clamped to [0, len(self)], like list.insert)."""
        idx = operator.index(index)
        if idx < 0:
            idx = max(0, idx + self._size)
        elif idx > self._size:
            idx = self._size

        if idx == 0:
            self.appendleft(value)
            return
        if idx == self._size:
            self.append(value)
            return

        # Grow first so there is always at least 1 free slot (no wrap-around collisions)
        if self._size == len(self._items):
            self._resize(len(self._items) * 2)

        n = len(self._items)
        if idx < self._size // 2:
            # Move _head backward by 1 and shift left prefix leftward
            new_head = (self._head - 1) % n
            for i in range(idx):
                self._items[(new_head + i) % n] = self._items[(self._head + i) % n]
                self._head = new_head
        else:
            # Shift right suffix rightward by 1
            for i in range(self._size, idx, -1):
                self._items[(self._head + i) % n] = self._items[
                    (self._head + i - 1) % n
                ]

        self._items[(self._head + idx) % n] = value
        self._size += 1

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

    def pop(self, index: int = -1) -> int:
        if self._size == 0:
            raise IndexError("pop from an empty IntDeque")
        if index == -1 or index == self._size - 1:
            value = self._items[self._physical_slot(self._size - 1)]
            self._size -= 1
            self._maybe_shrink()
            return value
        # Support MutableSequence.pop(index) for arbitrary indexes
        value = self[index]
        del self[index]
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

    def clear(self) -> None:
        self._items = array("i", [0] * self._min_capacity)
        self._head = 0
        self._size = 0

    def extend(self, values: Iterable[int]) -> None:
        # Guard against self.extend(self) infinite loop
        items = list(values) if values is self else values
        for v in items:
            self.append(v)

    def extendleft(self, values: Iterable[int]) -> None:
        items = list(values) if values is self else values
        for v in items:
            self.appendleft(v)

    def __iter__(self) -> Iterator[int]:
        n = len(self._items)
        for i in range(self._size):
            yield self._items[(self._head + i) % n]

    def __reversed__(self) -> Iterator[int]:
        n = len(self._items)
        for i in range(self._size - 1, -1, -1):
            yield self._items[(self._head + i) % n]

    def __contains__(self, value: object) -> bool:
        if not isinstance(value, int):
            return False
        return any(item == value for item in self)

    def __eq__(self, other: object) -> bool:
        if self is other:
            return True
        if not isinstance(other, IntDeque):
            return NotImplemented
        if self._size != other._size:
            return False
        return all(a == b for a, b in zip(self, other, strict=True))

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
