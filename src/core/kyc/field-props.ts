import type { FieldKind, FieldOfKind } from "./form-definition";
import type { FieldMark } from "./form-state";
import type { FormProblems, GroupValues } from "./form-values";

export type ValueOfKind<K extends FieldKind> = K extends "group" ? GroupValues : string;

export interface FieldProps<K extends FieldKind> {
  readonly path: string;
  readonly field: FieldOfKind<K>;
  readonly value: ValueOfKind<K>;
  readonly problems: FormProblems;
  readonly mark: FieldMark | undefined;
  readonly onChange: (value: ValueOfKind<K>) => void;
}
