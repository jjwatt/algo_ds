// Single FIFO queue BFS

function bfsQueue(graph, start) {
    const queue = [start];
    const visited = new Set([start]);

    while (queue.length > 0) {
        const current = queue.shift(); // Pop oldest node from frontier

        // Expand current node
        for (const neighbor of graph[current] || []) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor); // Add newly discovered node to frontier
            }
        }
    }
}

// Level-by-level Frontier Swap (Two-List / Layer Approach)
// Instead of mixing nodes from depth d and depth d+1 inside one queue,
// you expand the entire current frontier at once into a nextFrontier
// list. This is especially useful when tracking shortest-path distance d
// or doing multi-source BFS (like flood-fill distance grids)
function bfsLevelByLevel(graph, start) {
    let frontier = [start];
    const visited = new Set([start]);
    let depth = 0;

    while (frontier.length > 0) {
        const nextFrontier = [];

        // Expand every node in the current depth layer
        for (const current of frontier) {
            for (const neighbor of graph[current] || []) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    nextFrontier.push(neighbor);
                }
            }
        }
        frontier = nextFrontier; // Advance the frontier
        depth++;
    }
}
