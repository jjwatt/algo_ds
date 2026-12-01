def longest_valid_parentheses(s: str) -> int:
    max_len = 0
    stack: list[int] = [-1]

    for i, ch in enumerate(s):
        if ch == "(":
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                # Unmatched ')' becomes the new left anchor.
                stack.append(i)
            else:
                # Valid window spans (stack[-1], i] -> length is i - stack[-1])
                max_len = max(max_len, i - stack[-1])
    return max_len
