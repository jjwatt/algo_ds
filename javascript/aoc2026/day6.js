import assert from "node:assert";
import { readFile } from "node:fs/promises";

const TRANSFORMS = [
    (r, c) => [r, c],
    (r, c) => [r, -c],
    (r, c) => [-r, c],
    (r, c) => [-r, -c],
    (r, c) => [c, r],
    (r, c) => [c, -r],
    (r, c) => [-c, r],
    (r, c) => [-c, -r],
];

async function readConnections(filePath) {
    const content = await readFile(filePath, "utf8");
    return content.trim().split(/\s+/).filter(Boolean);
}

function buildEdgeList(edgeLines) {
    let edges = [];
    for (const line of edgeLines) {
        const [first, other] = line.split("-");
        for (const conn of other.split(",")) {
            edges.push([first, conn]);
        }
    }
    return edges;
}

function buildGraph(edges) {
    const graph = new Map();

    for (const [u, v] of edges) {
        if (!graph.has(u)) graph.set(u, new Set());
        if (!graph.has(v)) graph.set(v, new Set());

        graph.get(u).add(v);
        graph.get(v).add(u);
    }
    return graph;
}

function getBorderNodes(graph) {
    const border = new Set();
    for (const [node, neighbors] of graph.entries()) {
        if (neighbors.size < 4) {
            border.add(node);
        }
    }
    return border;
}

function expandFrontier(frontier, graph, visited) {
    const nextFrontier = new Set();
    for (const node of frontier) {
        for (const neighbor of graph.get(node)) {
            if (!visited.has(neighbor)) {
                nextFrontier.add(neighbor);
            }
        }
    }
    return nextFrontier;
}

function findMiddle(graph) {
    let frontier = getBorderNodes(graph);
    const visited = new Set(frontier);

    while (0 < frontier.size) {
        let nextFrontier = expandFrontier(frontier, graph, visited);
        if (nextFrontier.size === 0) break;
        for (const node of nextFrontier) {
            visited.add(node);
        }
        frontier = nextFrontier;
    }
    assert(frontier.size === 1);
    return [...frontier][0];
}

function printGrid(grid) {
    console.log(grid.map((row) => row.join("--")).join("\n|  |  |\n"));
}

function verifyGrid(grid, graph) {
    const rows = grid.length;
    const cols = grid[0]?.length ?? 0;
    const flat = grid.flat();
    const uniqueCount = new Set(flat).size;

    const isSquare = rows === cols && grid.every((row) => row.length === cols);
    const hasNoMissing = flat.every((node) => node !== undefined);
    const matchesGraphSize = uniqueCount === graph.size;

    console.log(
        `Grid: ${rows}x${cols} (${uniqueCount}/${graph.size} unique lights)`,
    );

    if (!isSquare || !hasNoMissing || !matchesGraphSize) {
        throw new Error("Untangled grid failed sanity check!");
    }
}

function untangleGrid(graph) {
    const placed = new Set();

    // 1. Pick any corner (neighbors.size === 2) to start Row 0
    // Find a corner node in graph
    const cornerEntry = [...graph.entries()].find(
        ([, neighbors]) => neighbors.size === 2,
    );
    if (!cornerEntry) throw new Error("No corner entry found");
    const [startCorner] = cornerEntry;

    // Initialize firstRow = [startCorner] and add startCorner to placed
    let firstRow = [startCorner];
    placed.add(startCorner);

    // 2. Walk along the top border until hitting the next corner
    while (true) {
        // Get the last node in firstRow
        const current = firstRow.at(-1);
        // Find an unplaced neighbor with neighbors.size < 4
        const next = [...graph.get(current)].find(
            (n) => !placed.has(n) && graph.get(n).size < 4,
        );
        // Push it onto firstRow and add it to placed
        firstRow.push(next);
        placed.add(next);
        // If that new node has neighbors.size === 2, break
        if (graph.get(next).size === 2) break;
    }

    const grid = [firstRow];

    // 3. Unzip the remaining rows directly below the previous row
    while (true) {
        const prevRow = grid.at(-1);
        // Check if prevRow[0] has any unplaced neighbor; if not, break
        const hasNextRow = [...graph.get(prevRow[0])].some(
            (n) => !placed.has(n),
        );
        if (!hasNextRow) break;
        // Build nextRow by mapping each node in prevRow to its single unplaced neighbor
        const nextRow = prevRow.map((node) =>
            [...graph.get(node)].find((n) => !placed.has(n)),
        );
        // Add every node in nextRow to placed
        for (const node of nextRow) {
            placed.add(node);
        }
        // Push nextRow onto grid
        grid.push(nextRow);
    }
    return grid;
}

function mapLocalCoords(grid) {
    const coords = new Map();

    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            coords.set(grid[r][c], { r, c });
        }
    }

    return coords;
}

function findOrientation(coords, anchors) {
    const [firstAnchor, ...otherAnchors] = anchors;
    const { r: r0, c: c0 } = coords.get(firstAnchor.id);

    for (const transform of TRANSFORMS) {
        const [tx0, ty0] = transform(r0, c0);
        const dx = firstAnchor.x - tx0;
        const dy = firstAnchor.y - ty0;
        // Check whether every anchor in otherAnchors matches its target (x, y)
        // after applying transform(r, c) + (dx, dy)
        const allMatch = otherAnchors.every(({ id, x, y }) => {
            const { r, c } = coords.get(id);
            const [tx, ty] = transform(r, c);
            return tx + dx === x && ty + dy === y;
        });
        // If all match, return { transform, dx, dy }
        if (allMatch) {
            return { transform, dx, dy };
        }
    }
    throw new Error("No valid grid orientation found for the given anchors");
}

function locateLight(graph, anchors, targetId) {
    const grid = untangleGrid(graph);
    const coords = mapLocalCoords(grid);
    const { transform, dx, dy } = findOrientation(coords, anchors);

    // Look up { r, c } for targetId in coords
    const target = coords.get(targetId);
    if (!target) {
        throw new Error(`Light ID ${targetId} not found in grid`);
    }
    // Apply transform(r, c) and add (dx, dy)
    const [tx, ty] = transform(target.r, target.c);
    const x = tx + dx;
    const y = ty + dy;

    return `${x},${y}`;
}

// --- Sample anchors (Expected for "7": "12,22") ---
const sampleAnchors = [
    { id: "1", x: 11, y: 20 },
    { id: "2", x: 10, y: 22 },
    { id: "3", x: 12, y: 20 },
];

// --- Real input anchors (Target: "2026") ---
const realAnchors = [
    { id: "1", x: 47, y: 30 },
    { id: "2", x: 29, y: 59 },
    { id: "3", x: 56, y: 35 },
];

const part1 = async () => {
    const sampleMiddle = findMiddle(
        buildGraph(
            buildEdgeList(await readConnections("./day6_sample_input.txt")),
        ),
    );
    console.log("Part 1, sample middle node: ", sampleMiddle);
    const realMiddle = findMiddle(
        buildGraph(buildEdgeList(await readConnections("./day6_input.txt"))),
    );
    console.log("Part1, real middle node: ", realMiddle);
};

const part2 = async () => {
    const sampleGraph = buildGraph(
        buildEdgeList(await readConnections("./day6_sample_input.txt")),
    );
    const sampleGrid = untangleGrid(sampleGraph);
    printGrid(sampleGrid);
    verifyGrid(sampleGrid, sampleGraph);
    console.log(
        "Sample Light 7:",
        locateLight(sampleGraph, sampleAnchors, "7"),
    );
    const realGraph = buildGraph(
        buildEdgeList(await readConnections("./day6_input.txt")),
    );
    const realGrid = untangleGrid(realGraph);
    verifyGrid(realGrid, realGraph);
    console.log(
        "Real Light 2026: ",
        locateLight(realGraph, realAnchors, "2026"),
    );
};

await part1();
await part2();

throw new Error();
