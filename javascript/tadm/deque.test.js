import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Deque } from "./deque.js";

describe("Deque amortized shrinking and wrap-around safety", () => {
    it("grows at 100% capacity and shrinks at 25% capacity without thrashing", () => {
        const dq = new Deque(4);
        assert.equal(dq.capacity, 4);

        // Fill to 4, then push 5th item -> grows to 8 (load factor 5/8 = 62.5%).
        for (let i = 1; i <= 5; i++) dq.pushBack(i);
        assert.equal(dq.capacity, 8);

        // Thrashing test right at the old boundary (4 <-> 5 items).
        for (let i = 0; i < 50; i++) {
            dq.popBack(); // size = 4 (50% of 8) -> must NOT shrink.
            assert.equal(dq.capacity, 8);
            dq.pushBack(5); // size = 5 -> must NOT grow.
            assert.equal(dq.capacity, 8);
        }

        // Pop down to 2 items (25% of 8) -> shrinks to 4.
        dq.popFront(); // size = 4.
        dq.popFront(); // size = 3.
        assert.equal(dq.capacity, 8);

        dq.popFront(); // size = 2 (25% of 8) -> triggers shrink to 4.
        assert.equal(dq.capacity, 4);
        assert.deepEqual([...dq], [4, 5]);
    });

    it("never shrinks below minCapacity", () => {
        const dq = new Deque(8);
        for (let i = 0; i < 16; i++) dq.pushBack(i);
        assert.equal(dq.capacity, 16);

        while (!dq.isEmpty) {
            dq.popFront();
        }
        assert.equal(dq.size, 0);
        assert.equal(dq.capacity, 8);
    });

    it("preserves element order when shrinking while wrapped around the buffer end.", () => {
        const dq = new Deque(4);
        // Grow to capacity 8.
        for (let i = 1; i <= 6; i++) dq.pushBack(i);
        assert.equal(dq.capacity, 8);

        // Advance head near end of the 8-slot array.
        assert.equal(dq.popFront(), 1);
        assert.equal(dq.popFront(), 2);
        assert.equal(dq.popFront(), 3);
        assert.equal(dq.popFront(), 4); // size = 2 -> shrinks to 4 while head was at index 4.

        assert.equal(dq.capacity, 4);
        assert.deepEqual([...dq], [5, 6]);

        // Wrap around the newly shrunk 4-slot buffer.
        dq.pushBack(7);
        dq.pushBack(8);
        assert.equal(dq.popFront(), 5);
        dq.pushBack(9); // wraps to index 0.

        assert.deepEqual([...dq], [6, 7, 8, 9]);
    });
});
