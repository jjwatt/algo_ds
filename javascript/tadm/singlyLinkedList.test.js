import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ListNode, SinglyLinkedList } from "./singlyLinkedList.js";

describe("SinglyLinkedList (Skiena 3-7)", () => {
    it("supports O(1) prepend, append, and insertAfter while maintaining head/tail", () => {
        /** @type {SinglyLinkedList<number>} */
        const list = new SinglyLinkedList();
        assert.equal(list.isEmpty, true);
        assert.equal(list.size, 0);

        const n20 = list.append(20);
        const n10 = list.prepend(10);
        const n30 = list.append(30);
        const n25 = list.insertAfter(n20, 25);

        assert.equal(list.head, n10);
        assert.equal(list.tail, n30);
        assert.equal(list.size, 4);
        assert.deepEqual(list.toArray(), [10, 20, 25, 30]);
        assert.equal(n25.value, 25);
    });

    it("deletes an interior node in O(1) via successor copy-and-splice", () => {
        const list = new SinglyLinkedList(["a", "b", "c", "d"]);
        const nodeB = list.search((v) => v === "b");
        assert.ok(nodeB !== null);

        list.deleteNode(nodeB);

        assert.deepEqual([...list], ["a", "c", "d"]);
        assert.equal(list.size, 3);
        // Note: nodeB now holds 'c' because 'c' was copied into nodeB's slot
        assert.equal(nodeB.value, "c");
    });

    it("updates tail pointer properly when deleting the penultimate node via deleteNode", () => {
        /**  @type {SinglyLinkedList<number>} */
        const list = new SinglyLinkedList([1, 2, 3]);
        const penultimate = list.search((v) => v === 2);
        assert.ok(penultimate !== null);

        // Deleting 2 copies 3 into 'penultimate' and splices out the old tail node
        list.deleteNode(penultimate);

        assert.deepEqual(list.toArray(), [1, 3]);
        assert.equal(list.tail, penultimate);
        assert.equal(list.tail?.value, 3);

        // Verify subsequent append works on the updated tail
        list.append(4);
        assert.deepEqual(list.toArray(), [1, 3, 4]);
    });

    it("handles tail deletion fallback, single-node deletion and foreign nodes", () => {
        /**  @type {SinglyLinkedList<number>} */
        const list = new SinglyLinkedList([100, 200, 300]);
        const tailNode = list.tail;
        assert.ok(tailNode !== null);

        list.deleteNode(tailNode);
        assert.deepEqual(list.toArray(), [100, 200]);
        assert.equal(list.tail?.value, 200);

        // Foreign node not belonging to this list throws Error
        const orphan = new ListNode(999);
        assert.throws(() => list.deleteNode(orphan), /does not belong/);

        // Pop remaining items down to empty
        assert.equal(list.popHead(), 100);
        assert.equal(list.size, 1);

        const onlyNode = list.head;
        assert.ok(onlyNode !== null);
        list.deleteNode(onlyNode);

        assert.equal(list.isEmpty, true);
        assert.equal(list.head, null);
        assert.equal(list.tail, null);
        assert.throws(() => list.deleteNode(onlyNode), /empty list/);
    });

    it("supports popHead and deleteAfter with proper tail updates and bounds errors", () => {
        const list = new SinglyLinkedList([10, 20, 30]);
        const headNode = list.head;
        assert.ok(headNode !== null);

        assert.equal(list.deleteAfter(headNode), 20);
        assert.deepEqual(list.toArray(), [10, 30]);

        assert.equal(list.deleteAfter(headNode), 30);
        assert.equal(list.tail, headNode);
        assert.throws(() => list.deleteAfter(headNode), RangeError);

        assert.equal(list.popHead(), 10);
        assert.throws(() => list.popHead(), RangeError);
    });
});
