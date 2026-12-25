function describeObject(value: object, parents: readonly object[]): string {
  const levelsUp = parents.indexOf(value) + 1;
  if (levelsUp > 0) return "↻".repeat(levelsUp);

  const describe = (item: unknown): string => describeValue(item, [value, ...parents]);
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "Date(invalid)" : `Date(${value.toISOString()})`;
  }
  if (value instanceof RegExp) return `/${value.source}/${value.flags}`;
  if (value instanceof Map) {
    const pairs = [...value].map(([key, item]) => `${describe(key)} → ${describe(item)}`);
    return `Map(${pairs.join(", ")})`;
  }
  if (value instanceof Set) return `Set(${[...value].map(describe).join(", ")})`;
  if (Array.isArray(value)) return `[${value.map(describe).join(", ")}]`;
  const fields = Object.entries(value).map(([name, item]) => {
    const key = /^[a-z_$][\w$]*$/i.test(name) ? name : JSON.stringify(name);
    return `${key}: ${describe(item)}`;
  });
  return fields.length === 0 ? "{}" : `{ ${fields.join(", ")} }`;
}

export function describeValue(value: unknown, parents: readonly object[] = []): string {
  if (value === null) return "null";
  switch (typeof value) {
    case "object":
      return describeObject(value, parents);
    case "string":
      return JSON.stringify(value);
    case "bigint":
      return `${value}n`;
    case "number":
      return Object.is(value, -0) ? "-0" : String(value);
    case "boolean":
      return String(value);
    default:
      return typeof value;
  }
}
