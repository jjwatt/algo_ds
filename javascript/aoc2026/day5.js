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

    if (inner == "bksp") {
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

    throw new Error(`Unknown button format: ${token}`);
}

const tokens = await readButtonTokens("./day5_sample_input.txt");
console.log(tokens);
console.log(parseButton("[bksp]"));
const multButton = parseButton("[*2]");
console.log(multButton.apply(2));
const divButton = parseButton("[/2]");
console.log(divButton.apply(4));

console.log(parseButton("()"));
