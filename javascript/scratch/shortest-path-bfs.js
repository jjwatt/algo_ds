function shortestDistance(graph, start, target) {
    if (start === target) return 0;

    // The frontier starts with only layer 0.
    let frontier = [start];
    const visited = new Set([start]);
    let distance = 0;

    while (0 < frontier.length) {
        const nextFrontier = [];
        distance++; // Every expansion moves one step further out.

        // Expand every node in the current layer.
        for (const node of frontier) {
            for (const neighbor of graph[node] || []) {
                if (neighbor === target) {
                    return distance;
                }

                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    nextFrontier.push(neighbor); // Collect nodes for layer d + 1.
                }
            }
        }

        // Advance the frontier to the newly discovered layer.
        frontier = nextFrontier;
    }
    return -1; // Target is unreachable
}

// Example usage:
const adjacencyList = {
    A: ["B", "C"],
    B: ["A", "D", "E"],
    C: ["A", "F"],
    D: ["B"],
    E: ["B", "F"],
    F: ["C", "E"],
};

console.log(shortestDistance(adjacencyList, "A", "F"));
