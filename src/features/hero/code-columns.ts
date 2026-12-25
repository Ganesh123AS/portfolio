import binarySearch from "./algorithms/binary-search.ts?raw";
import lruCache from "./algorithms/lru-cache.ts?raw";
import mergeSort from "./algorithms/merge-sort.ts?raw";
import shortestPath from "./algorithms/shortest-path.ts?raw";
import twoSum from "./algorithms/two-sum.ts?raw";
import validBrackets from "./algorithms/valid-brackets.ts?raw";

export const codeColumns: readonly string[] = [
  [binarySearch, shortestPath].join("\n"),
  [mergeSort, twoSum].join("\n"),
  [lruCache, validBrackets].join("\n"),
];
