from typing import Literal

import pytest

Player = Literal["X", "O"]


class TicTacToeTracker:
    """O(n) space, O(1)-per-move win detector for an n x n Tic-Tac-Toe board."""

    def __init__(self, n: int) -> None:
        if n <= 0:
            raise ValueError("Board size n must be positive")
        self.n = n
        self._rows = [0] * n
        self._cols = [0] * n
        self._main_diag: int = 0
        self._anti_diag: int = 0
        self._winner: Player | None = None

    @property
    def winner(self) -> Player | None:
        return self._winner

    def move(self, player: Player, row: int, col: int) -> bool:
        """Record 'player' at '(row, col)' in O(1) time; return True if this move wins."""
        if not (0 <= row < self.n and 0 <= col < self.n):
            raise IndexError(
                f"Move {row}, {col} out of bounds for {self.n}x{self.n} board."
            )
        if self._winner is not None:
            raise RuntimeError("Game has already been won")

        delta = 1 if player == "X" else -1
        target = delta * self.n

        self._rows[row] += delta
        self._cols[col] += delta

        on_main = row == col
        on_anti = row + col == self.n - 1

        if on_main:
            self._main_diag += delta
        if on_anti:
            self._anti_diag += delta

        won = (
            self._rows[row] == target
            or self._cols[col] == target
            or (on_main and self._main_diag == target)
            or (on_anti and self._anti_diag == target)
        )
        if won:
            self._winner = player
        return won


def test_row_and_column_wins() -> None:
    game = TicTacToeTracker(3)
    assert not game.move("X", 0, 0)
    assert not game.move("O", 1, 0)
    assert not game.move("X", 0, 1)
    assert not game.move("O", 1, 1)
    assert game.move("X", 0, 2) is True
    assert game.winner == "X"


def test_main_and_anti_diagonal_wins_on_4x4() -> None:
    # Main diagonal win: (0,0), (1,1), (2,2), (3,3)
    main_game = TicTacToeTracker(4)
    for i in range(3):
        assert not main_game.move("O", i, i)
        x_col = 2 if i == 1 else 1  # Avoids (1,1) and other main-diagonal cells
        assert not main_game.move("X", i, x_col)
    assert main_game.move("O", 3, 3) is True
    assert main_game.winner == "O"

    # Anti-diagonal win: r + c == 3 -> (0,3), (1,2), (2,1), (3,0)
    anti_game = TicTacToeTracker(4)
    anti_coords = [(0, 3), (1, 2), (2, 1), (3, 0)]
    for idx, (r, c) in enumerate(anti_coords):
        expected_win = idx == len(anti_coords) - 1
        assert anti_game.move("X", r, c) is expected_win
        if idx < 3:
            # Pick a non-anti-diagonal cell on row `r`
            o_col = 0 if r != 3 else 1
            anti_game.move("O", r, o_col)


def test_blocked_diagonal_does_not_false_win() -> None:
    game = TicTacToeTracker(3)
    game.move("X", 0, 0)  # main_diag = +1
    game.move("O", 1, 1)  # main_diag = 0 (blocks X on main diagonal)
    assert not game.move("X", 2, 2)  # main_diag = +1, not 3


def test_bounds_and_finished_game_errors() -> None:
    game = TicTacToeTracker(3)
    with pytest.raises(IndexError):
        game.move("X", 3, 0)

    game.move("X", 1, 0)
    game.move("X", 1, 1)
    game.move("X", 1, 2)
    with pytest.raises(RuntimeError):
        game.move("O", 0, 0)
