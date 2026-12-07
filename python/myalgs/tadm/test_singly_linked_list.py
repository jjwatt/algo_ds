import pytest

from singly_linked_list import ListNode, SinglyLinkedList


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
