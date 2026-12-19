#!/usr/bin/env python3

# *** 3-9
# Write a function which, given a sequence of digits 2-9 and a
# dictionary of n words, reports all words described by this sequence
# when typed in on a standard telephone keypad. For the sequence 269 you
# should return any, box, boy and cow among other words.

KEYPAD = {
    "2": "abc",
    "3": "def",
    "4": "ghi",
    "5": "jkl",
    "6": "mno",
    "7": "pqrs",
    "8": "tuv",
    "9": "wxyz",
}

CHAR_TO_DIGIT = {ch: digit for digit, letters in KEYPAD.items() for ch in letters}


def word_to_digits(word: str) -> str:
    return "".join(CHAR_TO_DIGIT[ch] for ch in word.lower())


def matching_words(digits: str, dictionary: list[str]) -> list[str]:
    return [word for word in dictionary if word_to_digits(word) == digits]


from collections.abc import Sequence

# Index 0 -> 'a', 1 -> 'b', ..., 25 -> 'z'
_KEYPAD_DIGITS: list[str] = [
    "2",
    "2",
    "2",  # a, b, c
    "3",
    "3",
    "3",  # d, e, f
    "4",
    "4",
    "4",  # g, h, i
    "5",
    "5",
    "5",  # j, k, l
    "6",
    "6",
    "6",  # m, n, o
    "7",
    "7",
    "7",
    "7",  # p, q, r, s
    "8",
    "8",
    "8",  # t, u, v
    "9",
    "9",
    "9",
    "9",  # w, x, y, z
]


def _char_to_digit(ch: str) -> str:
    lower = ch.lower()
    idx = ord(lower) - ord("a")
    if idx < 0 or len(_KEYPAD_DIGITS) <= idx:
        raise ValueError(f"unsupported character {ch!r}")
    return _KEYPAD_DIGITS[idx]


def _word_matches_digits(word: str, target_digits: list[str]) -> bool:
    if len(word) != len(target_digits):
        return False
    for ch, expected in zip(word, target_digits):
        if _char_to_digit(ch) != expected:
            return False
    return True


def matching_words_array_only(digits: str, words: Sequence[str]) -> list[str]:
    if not digits:
        raise ValueError("digits must be non-empty")
    target = list(digits)
    for d in target:
        if d < "2" or d > "9":
            raise ValueError(f"invalid digit {d!r}")

    matches: list[str] = []
    for word in words:
        if _word_matches_digits(word, target):
            matches.append(word)
    return matches
