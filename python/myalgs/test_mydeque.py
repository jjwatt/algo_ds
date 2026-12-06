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
        IntDeque(0)
    with pytest.raises(ValueError):
        IntDeque(-4)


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
