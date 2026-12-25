import { describe, expect, test } from "vitest";

import { codeReader } from "@/composition/code";
import { binarySearch } from "@/features/hero/algorithms/binary-search";
import { LruCache } from "@/features/hero/algorithms/lru-cache";
import { mergeSort } from "@/features/hero/algorithms/merge-sort";
import { shortestPath } from "@/features/hero/algorithms/shortest-path";
import { twoSum } from "@/features/hero/algorithms/two-sum";
import { hasValidBrackets } from "@/features/hero/algorithms/valid-brackets";

test("the card behind the computer gets the real source files", () => {
  const code = codeReader.readColumns();
  expect(code).toHaveLength(3);
  expect(code.join()).toContain("export function binarySearch");
  expect(code.join()).toContain("export class LruCache");
});

describe("the code shown behind the computer works", () => {
  test("binary search finds every item and reports a missing one", () => {
    const items = [1, 3, 5, 7, 9];
    expect(items.map((item) => binarySearch(items, item))).toEqual([0, 1, 2, 3, 4]);
    expect(binarySearch(items, 4)).toBe(-1);
    expect(binarySearch([], 4)).toBe(-1);
  });

  test("merge sort sorts and keeps equal items", () => {
    expect(mergeSort([5, 1, 4, 1, -3])).toEqual([-3, 1, 1, 4, 5]);
    expect(mergeSort([])).toEqual([]);
  });

  test("the shortest path wins, even with a loop", () => {
    const graph = { a: ["b", "c"], b: ["a", "d"], c: ["e"], d: ["e"], e: [] };
    expect(shortestPath(graph, "a", "e")).toEqual(["a", "c", "e"]);
    expect(shortestPath(graph, "e", "a")).toEqual([]);
  });

  test("two sum returns both places", () => {
    expect(twoSum([2, 7, 11, 15], 26)).toEqual([2, 3]);
    expect(twoSum([1, 2], 9)).toEqual([]);
  });

  test("brackets must close in order", () => {
    expect(["{[()]}", "", "(]", "(", ")"].map(hasValidBrackets)).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
  });

  test("the cache drops the item that was used longest ago", () => {
    const cache = new LruCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.get("a");
    cache.set("c", 3);
    expect([cache.get("a"), cache.get("b"), cache.get("c")]).toEqual([1, undefined, 3]);
  });
});
