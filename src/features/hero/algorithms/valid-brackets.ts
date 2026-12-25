const pairs = new Map([
  [")", "("],
  ["]", "["],
  ["}", "{"],
]);

export function hasValidBrackets(text: string): boolean {
  const stack: string[] = [];
  for (const sign of text) {
    const opening = pairs.get(sign);
    if (opening === undefined) stack.push(sign);
    else if (stack.pop() !== opening) return false;
  }
  return stack.length === 0;
}
