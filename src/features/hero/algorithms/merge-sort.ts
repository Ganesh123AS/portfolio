export function mergeSort(items: number[]): number[] {
  if (items.length < 2) return items;
  const middle = items.length >> 1;
  const left = mergeSort(items.slice(0, middle));
  const right = mergeSort(items.slice(middle));
  const sorted: number[] = [];
  let l = 0;
  let r = 0;
  while (l < left.length || r < right.length) {
    const a = left[l] ?? Infinity;
    const b = right[r] ?? Infinity;
    sorted.push(a <= b ? a : b);
    if (a <= b) l += 1;
    else r += 1;
  }
  return sorted;
}
