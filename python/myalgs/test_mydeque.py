from collections.abc import MutableSequence
import pytest
from mydeque import IntDeque


def test_empty_and_truthiness() -> None:
    dq = IntDeque()
    assert len(dq) == 0
    assert not dq

    with pytest.raises(IndexError):
        dq.pop()
    with pytest.raises(IndexError):
        dq.popleft()
    with pytest.raises(IndexError):
        dq.peek()
    with pytest.raises(IndexError):
        dq.peekleft()


def test_invalid_capacity() -> None:
    with pytest.raises(ValueError):
        IntDeque(initial_capacity=0)
    with pytest.raises(ValueError):
        IntDeque(initial_capacity=-4)


def test_wrap_around_and_resizing() -> None:
    dq = IntDeque(initial_capacity=4)
    dq.append(10)
    dq.append(20)
    dq.appendleft(5)
    dq.appendleft(1)
    assert list(dq) == [1, 5, 10, 20]
    assert dq.capacity == 4

    # Trigger growth while _head is wrapped.
    dq.append(30)
    assert dq.capacity == 8
    assert list(dq) == [1, 5, 10, 20, 30]
    assert dq.peekleft() == 1
    assert dq.peek() == 30

    # Shrink back down to min_capacity when load <= 25%.
    assert dq.popleft() == 1
    assert dq.popleft() == 5
    # size == 2 (25% of 8) -> shrinks to 4
    assert dq.pop() == 30
    assert dq.capacity == 4
    assert list(dq) == [10, 20]


def test_getitem_and_setitem_wrapped() -> None:
    dq = IntDeque(initial_capacity=4)
    dq.append(10)
    dq.append(20)
    dq.appendleft(5)
    dq.appendleft(1)

    # Positive indexing
    assert dq[0] == 1
    assert dq[1] == 5
    assert dq[2] == 10
    assert dq[3] == 20

    # Negative indexing
    assert dq[-1] == 20
    assert dq[-2] == 10
    assert dq[-3] == 5
    assert dq[-4] == 1

    # Mutation via __setitem__
    dq[0] = 99
    dq[-1] = 42
    assert list(dq) == [99, 5, 10, 42]


def test_indexing_bounds_and_type_errors() -> None:
    dq = IntDeque(initial_capacity=4)

    # Empty deque bounds
    with pytest.raises(IndexError):
        _ = dq[0]
    with pytest.raises(IndexError):
        _ = dq[-1]
    with pytest.raises(IndexError):
        dq[0] = 1

    dq.append(10)
    dq.append(20)

    # Out-of-bounds positive and negative indices
    with pytest.raises(IndexError):
        _ = dq[2]
    with pytest.raises(IndexError):
        _ = dq[-3]
    with pytest.raises(IndexError):
        dq[2] = 30
    with pytest.raises(IndexError):
        dq[-3] = 30

    # Slices raise TypeError just like collections.deque
    with pytest.raises(TypeError):
        _ = dq[0:1]  # type: ignore[index]


def test_drop_in_sliding_window_max() -> None:
    """Verify IntDeque works directly in sliding_window_max_deque."""
    nums = [1, 3, -1, -3, 5, 3, 6, 7]
    k = 3
    dq = IntDeque()
    result: list[int] = []

    for i, val in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and val >= nums[dq[-1]]:
            dq.pop()

        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])

    assert result == [3, 3, 5, 5, 6, 7]


def test_is_mutable_sequence() -> None:
    dq = IntDeque([1, 2, 3])
    assert isinstance(dq, MutableSequence)


def test_reversed_contains_and_equality() -> None:
    dq1 = IntDeque([10, 20, 30], initial_capacity=4)
    dq1.appendleft(5)  # Wrapped logical order: [5, 10, 20, 30]

    assert list(reversed(dq1)) == [30, 20, 10, 5]
    assert 20 in dq1
    assert 99 not in dq1
    assert "20" not in dq1

    dq2 = IntDeque([5, 10, 20, 30], initial_capacity=8)
    assert dq1 == dq2
    assert dq1 != IntDeque([5, 10, 20])
    assert dq1 != [5, 10, 20, 30]


def test_insert_and_delitem_both_halves() -> None:
    dq = IntDeque([10, 20, 30, 40], initial_capacity=4)

    # Insert near left half (triggers growth + left shift)
    dq.insert(1, 15)
    assert list(dq) == [10, 15, 20, 30, 40]

    # Insert near right half (triggers right shift)
    dq.insert(4, 35)
    assert list(dq) == [10, 15, 20, 30, 35, 40]

    # Clamped negative and out-of-bounds indices (matches list.insert)
    dq.insert(-100, 5)
    dq.insert(100, 50)
    assert list(dq) == [5, 10, 15, 20, 30, 35, 40, 50]

    # Delete from left half and right half
    del dq[1]  # removes 10
    del dq[-2]  # removes 40
    assert list(dq) == [5, 15, 20, 30, 35, 50]


def test_inherited_mutable_sequence_methods() -> None:
    dq = IntDeque([3, 1, 2, 1])
    assert dq.count(1) == 2
    assert dq.index(2) == 2

    dq.remove(1)
    assert list(dq) == [3, 2, 1]

    dq.reverse()
    assert list(dq) == [1, 2, 3]

    assert dq.pop(1) == 2
    assert list(dq) == [1, 3]

    dq.extend(dq)
    assert list(dq) == [1, 3, 1, 3]
