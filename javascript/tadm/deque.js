/**
 * Circular-buffer Deque with O(1) amortized push/pop and hysteresis-based resizing.
 * @template T
 */
export class Deque {
    /**  @type {(T | undefined)[]} */
    #items;
    #head = 0;
    #size = 0;
    #minCapacity;

    /**
     * @param {number} [initialCapacity=16]
     */
    constructor(initialCapacity = 16) {
        if (!Number.isInteger(initialCapacity) || initialCapacity < 1) {
            throw new RangeError("initialCapacity must be a positive integer");
        }
        this.#minCapacity = initialCapacity;
        this.#items = new Array(initialCapacity);
    }

    get size() {
        return this.#size;
    }

    get capacity() {
        return this.#items.length;
    }

    get isEmpty() {
        return this.#size === 0;
    }

    /**  @param {T} value */
    pushBack(value) {
        if (this.#size === this.#items.length) {
            this.#resize(this.#items.length * 2);
        }
        const tail = (this.#head + this.#size) % this.#items.length;
        this.#items[tail] = value;
        this.#size++;
    }

    /**  @param {T} value */
    pushFront(value) {
        if (this.#size === this.#items.length) {
            this.#resize(this.#items.length * 2);
        }
        this.#head = (this.#head - 1 + this.#items.length) % this.#items.length;
        this.#items[this.#head] = value;
        this.#size++;
    }

    /**  @returns {T | undefined} */
    popFront() {
        if (this.isEmpty) return undefined;
        const value = this.#items[this.#head];
        this.#items[this.#head] = undefined;
        this.#head = (this.#head + 1) % this.#items.length;
        this.#size--;

        this.#maybeShrink();
        return value;
    }

    /**  @returns {T | undefined} */
    popBack() {
        if (this.isEmpty) return undefined;
        const tail = (this.#head + this.#size - 1) % this.#items.length;
        const value = this.#items[tail];
        this.#items[tail] = undefined;

        this.#maybeShrink();
        this.#size--;
        return value;
    }

    /**  @returns {T | undefined} */
    peekFront() {
        return this.isEmpty ? undefined : this.#items[this.#head];
    }

    /**  @returns {T | undefined} */
    peekBack() {
        if (this.isEmpty) return undefined;
        const tail = (this.#head + this.#size - 1) % this.#items.length;
        return this.#items[tail];
    }

    /**
     * Releases excess memory by copying live elements into a smaller ring buffer.
     * Useful after a large one-time spike if you wan to reclaim memory immediately.
     */
    trimToSize() {
        const targetCapacity = Math.max(this.#minCapacity, this.#size);
        if (targetCapacity < this.#items.length) {
            this.#resize(targetCapacity);
        }
    }

    *[Symbol.iterator]() {
        for (let i = 0; i < this.#size; i++) {
            yield/**  @type {T} */ (
                this.#items[(this.#head + i) % this.#items.length]
            );
        }
    }

    #maybeShrink() {
        const currentCapacity = this.#items.length;
        if (
            currentCapacity > this.#minCapacity &&
            this.#size <= Math.floor(currentCapacity / 4)
        ) {
            const nextCapacity = Math.max(
                this.#minCapacity,
                Math.floor(currentCapacity / 2),
            );
            this.#resize(nextCapacity);
        }
    }

    /**  @param {number} newCapacity */
    #resize(newCapacity) {
        const next = new Array(newCapacity);
        for (let i = 0; i < this.#size; i++) {
            next[i] = this.#items[(this.#head + i) % this.#items.length];
        }
        this.#items = next;
        this.#head = 0;
    }
}
