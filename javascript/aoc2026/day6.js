import { readFile } from "node:fs/promises";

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

function findMiddle(graph) {
    let bestNode = null;
    let maxConnections = -1;

    for (const [node, neighbors] of graph.entries()) {
        if (neighbors.size > maxConnections) {
            maxConnections = neighbors.size;
            bestNode = node;
        }
    }
    return bestNode;
}

const edgeLines = await readConnections("./day6_input.txt");
const edgeList = buildEdgeList(edgeLines);
const graph = buildGraph(edgeList);
const middle = findMiddle(graph);
console.log(middle);
throw new Error("stop");
