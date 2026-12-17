import { readFile } from "node:fs/promises";

async function readButtonTokens(filePath) {
    const content = await readFile(filePath, "utf8");
    return content.trim().split(/\s+/).filter(Boolean);
}

function parseButton(token) {
    if (!token.startsWith("[") || !token.endsWith("]")) {
        throw new Error(`Invalid button token: ${token}`);
    }

    const inner = token.slice(1, -1);

    if (inner === "oct") {
        return {
            token,
            type: "octal",
            apply: (n) => Number(n.toString(8)),
        };
    }

    if (inner === "bksp") {
        return {
            token,
            type: "bksp",
            apply: (n) => Math.floor(n / 10),
        };
    }

    if (inner.startsWith("*")) {
        const factor = Number(inner.slice(1));
        return {
            token,
            type: "multiply",
            apply: (n) => n * factor,
        };
    }

    if (inner.startsWith("/")) {
        const divisor = Number(inner.slice(1));
        return {
            token,
            type: "divide",
            apply: (n) => Math.trunc(n / divisor),
        };
    }

    const parts = inner.split("->");
    if (parts.length === 2) {
        const [a, b] = parts;
        return {
            token,
            type: "replace",
            apply: (n) => Number(String(n).replaceAll(a, b)),
        };
    }

    if (/^\d+$/.test(inner)) {
        return {
            token,
            type: "append",
            apply: (n) => Number(String(n) + inner),
        };
    }
    throw new Error(`Unknown button format: ${token}`);
}

function expandFrontier(frontier, buttons, visited) {
    const nextFrontier = new Set();
    for (const currentValue of frontier) {
        for (const button of buttons) {
            const nextValue = button.apply(currentValue);
            if (visited.has(nextValue)) continue;
            nextFrontier.add(nextValue);
        }
    }
    return nextFrontier;
}

function findReachableNumbers(buttons, maxPresses) {
    const reachable = new Set([0]);
    console.log(
        // `reachable at start of findReachableNumbers: ${[...reachable]}`,
    );
    let frontier = new Set([0]);
    for (let press = 0; press < maxPresses; press++) {
        let nextFrontier = expandFrontier(frontier, buttons, reachable);
        if (nextFrontier.size === 0) break;
        for (const value of nextFrontier) {
            reachable.add(value);
        }
        // console.log(`reachable after press #${press}: ${[...reachable]}`);
        frontier = nextFrontier;
    }
    return reachable;
}

const tokens = await readButtonTokens("./day5_sample_input.txt");
console.log(tokens);
// console.log(parseButton("[bksp]"));
// const multButton = parseButton("[*2]");
// console.log(multButton.apply(2));
// const divButton = parseButton("[/2]");
// console.log(divButton.apply(4));
// const replaceButton = parseButton("[2->4]");
// console.log(replaceButton.apply(22));
// const octalButton = parseButton("[oct]");
// console.log(octalButton.apply(8));
// console.log(parseButton("[0]").apply(9));

const buttons = tokens.map(parseButton);
const reachable = findReachableNumbers(buttons, 3);
const total = [...reachable].reduce((p, c) => p + c);
console.log(`Sum of Reachable Part 1: ${total}`);

throw new Error("69");
