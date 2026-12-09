import pytest

from singly_linked_list import ListNode, SentinelSinglyLinkedList, SinglyLinkedList


def _assert_invariants[T](lst: SinglyLinkedList[T]) -> None:
    nodes = []
    curr = lst.head
    while curr is not None:
        nodes.append(curr)
        curr = curr.next

    assert len(lst) == len(nodes)
    if not nodes:
        assert lst.head is None
        assert lst.tail is None
        assert not lst
    else:
        assert lst.head is nodes[0]
        assert lst.tail is nodes[-1]
        assert lst.tail.next is None
        assert bool(lst)


def test_prepend_and_append_order() -> None:
    lst = SinglyLinkedList[int]()
    _assert_invariants(lst)

    n_mid = lst.append(20)
    _assert_invariants(lst)

    lst.prepend(10)
    lst.append(30)
    _assert_invariants(lst)

    assert n_mid.value == 20
    assert lst.to_list() == [10, 20, 30]


def test_insert_after_middle_and_tail() -> None:
    lst = SinglyLinkedList[str]()
    a = lst.append("a")
    b = lst.append("b")

    lst.insert_after(a, "a1")
    _assert_invariants(lst)
    assert lst.to_list() == ["a", "a1", "b"]

    c = lst.insert_after(b, "c")
    _assert_invariants(lst)
    assert c.value == "c"
    assert lst.to_list() == ["a", "a1", "b", "c"]


def test_pop_head_single_and_multiple() -> None:
    lst = SinglyLinkedList[int]()
    with pytest.raises(IndexError):
        lst.pop_head()

    lst.append(99)
    _assert_invariants(lst)
    assert lst.pop_head() == 99
    _assert_invariants(lst)

    lst.append(1)
    lst.append(2)
    lst.append(3)
    assert lst.pop_head() == 1
    assert lst.pop_head() == 2
    _assert_invariants(lst)
    assert lst.to_list() == [3]


def test_delete_after_middle_and_tail_updates_tail() -> None:
    lst = SinglyLinkedList[int]()
    n1 = lst.append(10)
    n2 = lst.append(20)
    n3 = lst.append(30)

    removed_mid = lst.delete_after(n1)
    assert removed_mid == 20
    assert n2.next is None
    _assert_invariants(lst)
    assert lst.to_list() == [10, 30]

    removed_tail = lst.delete_after(n1)
    assert removed_tail == 30
    assert n3.next is None
    _assert_invariants(lst)
    assert lst.to_list() == [10]

    with pytest.raises(IndexError):
        lst.delete_after(n1)


def test_search_found_and_missing() -> None:
    lst = SinglyLinkedList[tuple[str, int]]()
    lst.append(("alpha", 1))
    target = lst.append(("beta", 2))
    lst.append(("gamma", 3))

    found = lst.search(lambda item: item[0] == "beta")
    assert found is target
    assert found is not None and found.value == ("beta", 2)

    missing = lst.search(lambda item: item[1] == 999)
    assert missing is None


def test_delete_node_interior_and_penultimate_updates_tail() -> None:
    lst = SinglyLinkedList[str]()
    n_a = lst.append("A")
    n_b = lst.append("B")
    n_c = lst.append("C")
    n_d = lst.append("D")

    # Interior node: copies "C" into n_b and splices out n_c
    lst.delete_node(n_b)
    assert n_b.value == "C"
    assert n_c.next is None
    assert lst.tail is n_d
    _assert_invariants(lst)
    assert lst.to_list() == ["A", "C", "D"]

    # Attempting to delete already spliced n_c is rejected as not in list
    with pytest.raises(ValueError):
        lst.delete_node(n_c)

    # Current second-to-last node is n_b: copies "D" into n_b and splices out tail n_d
    lst.delete_node(n_b)
    assert n_b.value == "D"
    assert n_d.next is None
    assert lst.tail is n_b
    _assert_invariants(lst)
    assert lst.to_list() == ["A", "D"]

    # Current tail node (n_b): falls back to predecessor scan and updates tail to n_a
    lst.delete_node(n_b)
    assert lst.tail is n_a
    _assert_invariants(lst)
    assert lst.to_list() == ["A"]

    # Only remaining node (n_a): list becomes empty
    lst.delete_node(n_a)
    _assert_invariants(lst)
    assert lst.to_list() == []


def _assert_sentinel_invariants[T](lst: SentinelSinglyLinkedList[T]) -> None:
    real_nodes: list[ListNode[T]] = []
    curr: ListNode[T] | None = lst.head
    while curr is not None and curr is not lst.sentinel:
        real_nodes.append(curr)
        curr = curr.next

    assert curr is lst.sentinel
    assert lst.sentinel.next is None
    assert len(lst) == len(real_nodes)
    assert bool(lst) is (len(real_nodes) > 0)


def test_delete_last_real_node_promotes_sentinel_in_o1() -> None:
    lst = SentinelSinglyLinkedList[str]()
    _assert_sentinel_invariants(lst)

    n1 = lst.prepend("C")
    n1 = lst.prepend("B")
    n1 = lst.prepend("A")
    # Re-build in order A -> B -> C -> sentinel
    empty = SentinelSinglyLinkedList[str]()
    na = empty.prepend("C")
    nb = empty.prepend("B")
    nc = empty.prepend("A")
    # nc -> nb -> na -> sentinel, so let's append via insert_after from head
    s = SentinelSinglyLinkedList[str]()
    a = s.prepend("A")
    b = s.insert_after(a, "B")
    c = s.insert_after(b, "C")
    _assert_sentinel_invariants(s)
    assert s.to_list() == ["A", "B", "C"]

    # Delete last real node `c` (whose `.next` is `s.sentinel`)
    s.delete_node(c)
    assert s.sentinel is c
    assert c.next is None
    _assert_sentinel_invariants(s)
    assert s.to_list() == ["A", "B"]

    # Delete interior node `a` (copies `b` into `a`, splices out `b`)
    s.delete_node(a)
    assert a.value == "B"
    assert b.next is None
    _assert_sentinel_invariants(s)
    assert s.to_list() == ["B"]

    # Delete final real node (now `a`)
    s.delete_node(a)
    assert s.head is s.sentinel
    _assert_sentinel_invariants(s)
    assert s.to_list() == []

    # Keeping unused variables `na`, `nb`, `nc`, `n1` out of test noise
    del na, nb, nc, n1


def test_delete_node_rejects_sentinel_and_empty() -> None:
    lst = SentinelSinglyLinkedList[int]()
    with pytest.raises(ValueError):
        lst.delete_node(lst.sentinel)

    n = lst.prepend(10)
    with pytest.raises(ValueError):
        lst.delete_node(lst.sentinel)

    lst.delete_node(n)
    with pytest.raises(ValueError):
        lst.delete_node(n)


def test_append_o1_without_tail_pointer() -> None:
    lst = SentinelSinglyLinkedList[str]()

    # Append into empty list (head remains appended_node, sentinel advances)
    n1 = lst.append("first")
    assert lst.head is n1
    assert n1.value == "first"
    assert n1.next is lst.sentinel
    assert len(lst) == 1
    assert lst.to_list() == ["first"]

    # Append additional items in O(1) without scanning
    n2 = lst.append("second")
    n3 = lst.append("third")
    assert n1.next is n2
    assert n2.next is n3
    assert n3.next is lst.sentinel
    assert len(lst) == 3
    assert lst.to_list() == ["first", "second", "third"]

    # Deleting the appended last real item still runs in O(1)
    lst.delete_node(n3)
    assert lst.sentinel is n3
    assert len(lst) == 2
    assert lst.to_list() == ["first", "second"]
