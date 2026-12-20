#!/usr/bin/env python3

# *** 3-10
# Two strings, X and Y are anagrams if the letters of X can be
# rearranged to form Y. For example, silent/listen and incest/insect are
# anagrams. Give an efficient algorithm to determine whether strings X
# and Y are anagrams.


from collections import defaultdict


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
