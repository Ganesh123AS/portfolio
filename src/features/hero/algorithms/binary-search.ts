export function binarySearch(items: number[], wanted: number): number {
  let low = 0;
  let high = items.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const guess = items[middle] ?? NaN;
    if (guess === wanted) return middle;
    if (guess < wanted) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}
