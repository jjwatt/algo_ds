import assert from "node:assert";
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

const edgeLines = await readConnections("./day6_sample_input.txt");
const edgeList = buildEdgeList(edgeLines);
const graph = buildGraph(edgeList);
const middle = findMiddle(graph);
console.log(middle);
