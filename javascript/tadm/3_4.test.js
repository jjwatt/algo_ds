import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MinStack } from "./3_4.js";

describe("MinStack", () => {
    it("handles strings lexicographically", () => {
        /** @type {MinStack<string>} */
        const stack = new MinStack();
        stack.push("pear");
        stack.push("apple");
        stack.push("banana");

        assert.equal(stack.findMin(), "apple");
        assert.equal(stack.pop(), "banana");
        assert.equal(stack.findMin(), "apple");
        assert.equal(stack.pop(), "apple");
        assert.equal(stack.findMin(), "pear");
    });

    it("handles numbers and duplicate minimums", () => {
        /** @type {MinStack<number>} */
        const stack = new MinStack();
        stack.push(5);
        assert.equal(stack.findMin(), 5);
        stack.push(3);
        assert.equal(stack.findMin(), 3);
        stack.push(1);
        assert.equal(stack.findMin(), 1);

        stack.push(2);
        assert.equal(stack.findMin(), 1);
        stack.push(4);
        assert.equal(stack.findMin(), 1);
        stack.push(1); // Duplicate min
        assert.equal(stack.findMin(), 1);

        assert.equal(stack.pop(), 1);
        assert.equal(stack.findMin(), 1); // Original 1 is still preserved
    });

    it("supports custom objects via comparator", () => {
        /** @type {MinStack<{ task: string, priority: number }>} */
        const stack = new MinStack((a, b) => a.priority <= b.priority);
        stack.push({ task: "low", priority: 10 });
        stack.push({ task: "urgent", priority: 1 });
        stack.push({ task: "medium", priority: 5 });

        assert.deepEqual(stack.findMin(), { task: "urgent", priority: 1 });
        stack.pop();
        assert.deepEqual(stack.findMin(), { task: "urgent", priority: 1 });
        stack.pop();
        assert.deepEqual(stack.findMin(), { task: "low", priority: 10 });
    });

    it("throws RangeError when popping or finding min on an empty stack", () => {
        const stack = new MinStack();
        assert.throws(() => stack.pop(), RangeError);
        assert.throws(() => stack.findMin(), RangeError);
    });
});
