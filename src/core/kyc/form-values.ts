import { isNepaliDate, parseIsoDate } from "../calendar/nepali-calendar";
import type { FormDefinition, FormField, SimpleField } from "./form-definition";

export type SimpleValues = Readonly<Record<string, string>>;
export type GroupValues = readonly SimpleValues[];
export type FieldValue = string | GroupValues;
export type FormValues = Readonly<Record<string, FieldValue>>;

export type FieldProblem = "required" | "email" | "phone" | "date" | "option";
export type FormProblems = Readonly<Record<string, FieldProblem>>;

export function emptyRow(fields: readonly SimpleField[]): SimpleValues {
  return Object.fromEntries(fields.map((field) => [field.name, ""]));
}

export function emptyValues(definition: FormDefinition): FormValues {
  return Object.fromEntries(
    definition.fields.map((field): [string, FieldValue] => [
      field.name,
      field.kind === "group" ? [emptyRow(field.fields)] : "",
    ]),
  );
}

export function isVisible(field: FormField | SimpleField, values: FormValues): boolean {
  return field.showWhen === undefined || values[field.showWhen.field] === field.showWhen.equals;
}

function checkFormat(field: SimpleField, value: string): FieldProblem | undefined {
  switch (field.kind) {
    case "text":
      if (field.pattern === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "email";
      if (field.pattern === "phone" && !/^\+?[\d\s-]{7,15}$/.test(value)) return "phone";
      return undefined;
    case "nepali-date": {
      const date = parseIsoDate(value);
      return date !== undefined && isNepaliDate(date) ? undefined : "date";
    }
    case "select":
      return field.options.includes(value) ? undefined : "option";
    case "file":
      return undefined;
  }
}

function checkSimple(field: SimpleField, value: string): FieldProblem | undefined {
  if (value.trim() === "") return field.required ? "required" : undefined;
  return checkFormat(field, value.trim());
}

export function problemKey(group: string, row: number, field: string): string {
  return `${group}.${row}.${field}`;
}

export function checkValues(definition: FormDefinition, values: FormValues): FormProblems {
  const problems: Record<string, FieldProblem> = {};
  for (const field of definition.fields) {
    if (!isVisible(field, values)) continue;
    const value = values[field.name];
    if (field.kind !== "group") {
      const problem = checkSimple(field, typeof value === "string" ? value : "");
      if (problem !== undefined) problems[field.name] = problem;
      continue;
    }
    const rows = Array.isArray(value) ? value : [];
    rows.forEach((row: SimpleValues, index: number) => {
      for (const inner of field.fields) {
        const problem = checkSimple(inner, row[inner.name] ?? "");
        if (problem !== undefined) problems[problemKey(field.name, index, inner.name)] = problem;
      }
    });
  }
  return problems;
}
