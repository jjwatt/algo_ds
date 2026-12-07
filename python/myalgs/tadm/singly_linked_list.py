# *** 3-7
# Work out the details of supporting constant-time deletion from a
# singly linked-list as per the footnote from page 79, ideally to an
# actual implementation. Support the other operations as efficiently as
# possible.

from __future__ import annotations

from collections.abc import Callable, Iterator
from dataclasses import dataclass


@dataclass
class ListNode[T]:
    value: T
    next: ListNode[T] | None = None


class SinglyLinkedList[T]:
    def __init__(self) -> None:
        self.head: ListNode[T] | None = None
        self.tail: ListNode[T] | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __bool__(self) -> bool:
        return 0 < self._size

    def __iter__(self) -> Iterator[T]:
        curr = self.head
        while curr is not None:
            yield curr.value
            curr = curr.next

    def to_list(self) -> list[T]:
        return list(self)

    def prepend(self, value: T) -> ListNode[T]:
        """Insert a new node at the head in O(1) time."""
        node = ListNode(value=value, next=self.head)
        self.head = node
        if self.tail is None:
            self.tail = node
        self._size += 1
        return node

    def append(self, value: T) -> ListNode[T]:
        """Insert a new node at the tail in O(1) time."""
        node = ListNode(value=value, next=None)
        if self.tail is None:
            self.head = node
            self.tail = node
        else:
            self.tail.next = node
            self.tail = node
        self._size += 1
        return node

    def insert_after(self, target: ListNode[T], value: T) -> ListNode[T]:
        """Insert a new node immediately after 'target' in O(1) time."""
        node = ListNode(value=value, next=target.next)
        target.next = node
        if self.tail is target:
            self.tail = node
        self._size += 1
        return node

    def pop_head(self) -> T:
        """Remove and return the head value in O(1) time."""
        if self.head is None:
            raise IndexError("pop_head from empty SinglyLinkedList")
        removed = self.head
        self.head = removed.next
        if self.head is None:
            self.tail = None
        self._size -= 1
        return removed.value

    def delete_after(self, target: ListNode[T]) -> T:
        """Remove and return the node immediately after 'target' in O(1) time."""
        if target.next is None:
            raise IndexError("delete_after requires a non-None successor node")
        removed = target.next
        target.next = removed.next
        if self.tail is removed:
            self.tail = target
        removed.next = None
        self._size -= 1
        return removed.value

    def search(self, predicate: Callable[[T], bool]) -> ListNode[T] | None:
        """Return the first node whose value satisfies 'predicate' or None."""
        curr = self.head
        while curr is not None:
            if predicate(curr.value):
                return curr
            curr = curr.next
        return None

    def delete_node(self, node: ListNode[T]) -> None:
        """Delete 'node' in O(1) time via successor copy-and-splice.

        Falls back to a predecessor scan only when 'node' is the last node
        ('node.next is None'), because there is no successor to copy forward.
        """
        if self.head is None or self._size == 0:
            raise ValueError("node not found in empty list")

        if node.next is not None:
            successor = node.next
            node.value = successor.value
            node.next = successor.next
            if self.tail is successor:
                self.tail = node
            successor.next = None
            self._size -= 1
            return

        if self.head is node:
            self.head = None
            self.tail = None
            self._size = 0
            return

        prev = self.head
        while prev.next is not None and prev.next is not node:
            prev = prev.next
        if prev.next is not node:
            raise ValueError("node does not belong to this list")

        prev.next = None
        self.tail = prev
        self._size -= 1
