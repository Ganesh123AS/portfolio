export function twoSum(items: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (const [index, item] of items.entries()) {
    const partner = seen.get(target - item);
    if (partner !== undefined) return [partner, index];
    seen.set(item, index);
  }
  return [];
}
