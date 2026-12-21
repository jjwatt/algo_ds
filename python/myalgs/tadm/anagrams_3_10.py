#!/usr/bin/env python3

# *** 3-10
# Two strings, X and Y are anagrams if the letters of X can be
# rearranged to form Y. For example, silent/listen and incest/insect are
# anagrams. Give an efficient algorithm to determine whether strings X
# and Y are anagrams.

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable

import pytest


def are_anagrams_single_array(x: str, y: str) -> bool:
    """Check if two lowercase ASCII strings are anagrams in O(n) time, O(1) space."""
    if len(x) != len(y):
        return False

    counts = [0] * 26
    base = ord("a")

    for ch_x, ch_y in zip(x, y):
        counts[ord(ch_x) - base] += 1
        counts[ord(ch_y) - base] -= 1

    return all(c == 0 for c in counts)


def are_anagrams_unicode(x: str, y: str) -> bool:
    """Check if two arbitrary Unicode strings are anagrams in O(n) expected time."""
    if len(x) != len(y):
        return False

    counts: dict[str, int] = defaultdict(int)
    for ch_x, ch_y in zip(x, y):
        counts[ch_x] += 1
        counts[ch_y] -= 1

    return all(c == 0 for c in counts.values())


def _frequency_signature(word: str) -> tuple[int, ...]:
    """Return a 26-element character count tuple for lowercase ASCII ('a'-'z')."""
    counts = [0] * 26
    base = ord("a")

    for ch in word:
        idx = ord(ch) - base
        if not (0 <= idx < 26):
            raise ValueError(f"unsupported character {ch!r} in word {word!r}")
        counts[idx] += 1
    return tuple(counts)


def group_anagrams(words: Iterable[str]) -> list[list[str]]:
    """Group lowercase ASCII words into anagram buckets in O(n * k) time."""
    buckets: dict[tuple[int, ...], list[str]] = defaultdict(list)

    for word in words:
        sig = _frequency_signature(word)
        buckets[sig].append(word)

    return list(buckets.values())


def _normalize_groups(groups: list[list[str]]) -> list[list[str]]:
    return sorted([sorted(g) for g in groups])


def test_group_anagrams_standard_and_duplicates() -> None:
    words = ["eat", "tea", "tan", "ate", "nat", "bat", "eat"]
    result = group_anagrams(words)

    assert _normalize_groups(result) == [
        ["ate", "eat", "eat", "tea"],
        ["bat"],
        ["nat", "tan"],
    ]


def test_group_anagrams_empty_and_singletons() -> None:
    assert group_anagrams([]) == []
    assert group_anagrams(["", ""]) == [["", ""]]
    assert _normalize_groups(group_anagrams(["a", "b", "c"])) == [["a"], ["b"], ["c"]]


def test_group_anagrams_rejects_non_lowercase_ascii() -> None:
    with pytest.raises(ValueError):
        group_anagrams(["eat", "Tea"])
