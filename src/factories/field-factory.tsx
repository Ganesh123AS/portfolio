import type { ComponentType, ReactElement } from "react";

import type { FieldProps } from "@/core/kyc/field-props";
import type { FieldKind } from "@/core/kyc/form-definition";

export type FieldRegistry = {
  readonly [K in FieldKind]: ComponentType<FieldProps<K>>;
};

export type CreateField = <K extends FieldKind>(
  config: { readonly kind: K } & FieldProps<K>,
) => ReactElement;

export const createFieldFactory = (registry: FieldRegistry): CreateField => {
  return function createField<K extends FieldKind>({
    kind,
    ...props
  }: { readonly kind: K } & FieldProps<K>): ReactElement {
    const Field: ComponentType<FieldProps<K>> = registry[kind];
    const { path, field, value, problems, mark, onChange } = props;
    return (
      <Field
        key={path}
        path={path}
        field={field}
        value={value}
        problems={problems}
        mark={mark}
        onChange={onChange}
      />
    );
  };
};
