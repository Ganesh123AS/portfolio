import { type ClientRecord, mergeClientData } from "./client-data";
import type { FormDefinition } from "./form-definition";
import {
  checkValues,
  emptyValues,
  type FieldValue,
  type FormProblems,
  type FormValues,
  isVisible,
} from "./form-values";

export type FieldMark = "filled" | "kept";

export interface LoadedFields {
  readonly filled: readonly string[];
  readonly kept: readonly string[];
}

export interface FormState {
  readonly definition: FormDefinition;
  readonly values: FormValues;
  readonly editedByUser: ReadonlySet<string>;
  readonly marks: Readonly<Record<string, FieldMark>>;
  readonly loaded: LoadedFields | undefined;
  readonly problems: FormProblems;
  readonly isComplete: boolean;
}

export type FormAction =
  | { readonly kind: "define"; readonly definition: FormDefinition }
  | { readonly kind: "change"; readonly name: string; readonly value: FieldValue }
  | { readonly kind: "client-data"; readonly record: ClientRecord }
  | { readonly kind: "check" };

export function startForm(definition: FormDefinition): FormState {
  return {
    definition,
    values: emptyValues(definition),
    editedByUser: new Set(),
    marks: {},
    loaded: undefined,
    problems: {},
    isComplete: false,
  };
}

export function fitValues(definition: FormDefinition, values: FormValues): FormValues {
  const empty = emptyValues(definition);
  return Object.fromEntries(
    Object.entries(empty).map(([name, blank]): [string, FieldValue] => {
      const value = values[name];
      const hasSameShape = value !== undefined && Array.isArray(value) === Array.isArray(blank);
      return [name, hasSameShape ? value : blank];
    }),
  );
}

export function visibleValues({ definition, values }: FormState): FormValues {
  return Object.fromEntries(
    definition.fields
      .filter((field) => isVisible(field, values))
      .map((field): [string, FieldValue] => [field.name, values[field.name] ?? ""]),
  );
}

function withoutProblemsOf(problems: FormProblems, names: ReadonlySet<string>): FormProblems {
  return Object.fromEntries(
    Object.entries(problems).filter(([path]) => !names.has(path.split(".")[0] ?? "")),
  );
}

export function updateForm(state: FormState, action: FormAction): FormState {
  switch (action.kind) {
    case "define":
      return {
        ...state,
        definition: action.definition,
        values: fitValues(action.definition, state.values),
        problems: {},
        isComplete: false,
      };
    case "change": {
      const { [action.name]: _old, ...marks } = state.marks;
      return {
        ...state,
        values: { ...state.values, [action.name]: action.value },
        editedByUser: new Set([...state.editedByUser, action.name]),
        marks,
        problems: withoutProblemsOf(state.problems, new Set([action.name])),
        isComplete: false,
      };
    }
    case "client-data": {
      const { definition, editedByUser } = state;
      const { values, filled, kept } = mergeClientData(
        definition,
        state.values,
        editedByUser,
        action.record,
      );
      const marks = Object.fromEntries([
        ...filled.map((name): [string, FieldMark] => [name, "filled"]),
        ...kept.map((name): [string, FieldMark] => [name, "kept"]),
      ]);
      return {
        ...state,
        values,
        marks,
        loaded: { filled, kept },
        problems: withoutProblemsOf(state.problems, new Set(filled)),
        isComplete: false,
      };
    }
    case "check": {
      const problems = checkValues(state.definition, state.values);
      return { ...state, problems, isComplete: Object.keys(problems).length === 0 };
    }
  }
}
