type Graph = Record<string, string[]>;

export function shortestPath(graph: Graph, from: string, to: string): string[] {
  const queue = [[from]];
  const seen = new Set([from]);
  for (const path of queue) {
    const last = path.at(-1) ?? from;
    if (last === to) return path;
    for (const next of graph[last] ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push([...path, next]);
    }
  }
  return [];
}
