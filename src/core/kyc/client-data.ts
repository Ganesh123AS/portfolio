import type { FormDefinition } from "./form-definition";
import type { FieldValue, FormValues } from "./form-values";

export type ClientRecord = Readonly<Record<string, FieldValue>>;

export interface MergeResult {
  readonly values: FormValues;
  readonly filled: readonly string[];
  readonly kept: readonly string[];
}

function hasContent(value: FieldValue | undefined): boolean {
  if (value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  return value.some((row) => Object.values(row).some((cell) => cell.trim() !== ""));
}

export function mergeClientData(
  definition: FormDefinition,
  values: FormValues,
  editedByUser: ReadonlySet<string>,
  record: ClientRecord,
): MergeResult {
  const next: Record<string, FieldValue> = { ...values };
  const filled: string[] = [];
  const kept: string[] = [];

  for (const field of definition.fields) {
    const incoming = record[field.name];
    if (incoming === undefined || !hasContent(incoming)) continue;
    if ((field.kind === "group") !== Array.isArray(incoming)) continue;

    const belongsToUser = editedByUser.has(field.name) && hasContent(values[field.name]);
    if (belongsToUser || field.kind === "file") {
      if (hasContent(values[field.name])) kept.push(field.name);
      continue;
    }
    next[field.name] = incoming;
    filled.push(field.name);
  }
  return { values: next, filled, kept };
}
