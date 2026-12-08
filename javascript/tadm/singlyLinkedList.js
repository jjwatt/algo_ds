// *** 3-7
// Work out the details of supporting constant-time deletion from a
// singly linked-list as per the footnote from page 79, ideally to an
// actual implementation. Support the other operations as efficiently as
// possible.

/**
 * Node in a singly linked list.
 * @template T
 */
export class ListNode {
    /**
     * @param {T} value
     * @param {ListNode<T> | null} [next=null]
     */
    constructor(value, next = null) {
        this.value = value;
        this.next = next;
    }
}

/**
 * Singly linked list supporting O(1) head/tail insertions, O(1) interior node
 * deletion via successor copy-and-splice (Skiena 3-7), and iterable traversal.
 *
 * @template T
 */
export class SinglyLinkedList {
    /**  @type {ListNode<T> | null} */
    head = null;

    /**  @type {ListNode<T> | null} */
    tail = null;

    #size = 0;

    /**
     * @param {Iterable<T>} [iterable] Optional initial elements
     */
    constructor(iterable) {
        if (iterable) {
            for (const value of iterable) {
                this.append(value);
            }
        }
    }

    get size() {
        return this.#size;
    }

    get isEmpty() {
        return this.#size === 0;
    }

    *[Symbol.iterator]() {
        let curr = this.head;
        while (curr != null) {
            yield curr.value;
            curr = curr.next;
        }
    }

    /**
     * Converts the list into a standard JavaScript array in O(n) time.
     * @returns {T[]}
     */
    toArray() {
        return [...this];
    }

    /**
     * Inserts a new node at the head in O(1) time.
     * @param {T} value
     * @returns {ListNode<T>}
     */
    prepend(value) {
        const node = new ListNode(value, this.head);
        this.head = node;
        if (this.tail === null) {
            this.tail = node;
        }
        this.#size++;
        return node;
    }

    /**
     * Inserts a new node at the tail in O(1) time.return
     * @param {T} value
     * @returns {ListNode<T>}
     */
    append(value) {
        const node = new ListNode(value, null);
        if (this.tail === null) {
            this.head = node;
            this.tail = node;
        } else {
            this.tail.next = node;
            this.tail = node;
        }
        this.#size++;
        return node;
    }

    /**
     * Inserts a new node immediately after 'target' in O(1) time.
     * @param {ListNode<T>} target
     * @param {T} value
     * @returns {ListNode<T>}
     */
    insertAfter(target, value) {
        const node = new ListNode(value, target.next);
        target.next = node;
        if (this.tail === target) {
            this.tail = node;
        }
        this.#size++;
        return node;
    }

    /**
     * Removes and returns the head value in O(1) time.
     * @returns {T}
     * @throws {RangeError} If the list is empty
     */
    popHead() {
        if (this.head === null) {
            throw new RangeError("popHead from empty SinglyLinkedList");
        }
        const removed = this.head;
        this.head = removed.next;
        if (this.head === null) {
            this.tail = null;
        }
        removed.next = null;
        this.#size--;
        return removed.value;
    }

    /**  Removes and returns the value immediately after 'target' in O(1) time.
     * @param {ListNode<T>} target
     * @returns {T}
     * @throws {RangeError} If 'target' has no successor node
     */
    deleteAfter(target) {
        if (target.next === null) {
            throw new RangeError(
                "deleteAfter requires a non-null successor node",
            );
        }
        const removed = target.next;
        target.next = removed.next;
        if (this.tail === removed) {
            this.tail = target;
        }
        removed.next = null;
        this.#size--;
        return removed.value;
    }

    /**  Returns the first node whose value satisfies 'predicate', or null.return
     * @param {(value: T) => boolean} predicate
     * @returns {ListNode<T> | null}
     */
    search(predicate) {
        let curr = this.head;
        while (curr != null) {
            if (predicate(curr.value)) {
                return curr;
            }
            curr = curr.next;
        }
        return null;
    }

    /**
     * Deletes 'node' in O(1) time via successor copy-and-splice.
     *
     * Falls back to an O(n) predecessor scan only when 'node' is the tail
     * ('node.next === null'), because there is no successor to copy forward.
     *
     * @param {ListNode<T>} node
     * @returns {void}
     * @throws {Error} If the list is empty or 'node' does not belong to this list
     */
    deleteNode(node) {
        if (this.head === null || this.#size === 0) {
            throw new Error("node not found in empty list");
        }

        // O(1) fast path: copy successor's payload and splice successor out
        if (node.next !== null) {
            const successor = node.next;
            node.value = successor.value;
            node.next = successor.next;
            if (this.tail === successor) {
                this.tail = node;
            }
            successor.next = null;
            this.#size--;
            return;
        }

        // Single-element list where 'node' is both head and tail
        if (this.head === node) {
            this.head = null;
            this.tail = null;
            this.#size = 0;
            return;
        }

        // O(n) tail-deletion fallback: scan for predecessor
        let prev = this.head;
        while (prev.next !== null && prev.next !== node) {
            prev = prev.next;
        }
        if (prev.next !== node) {
            throw new Error("node does not belong to this list");
        }

        prev.next = null;
        this.tail = prev;
        this.#size--;
    }
}
