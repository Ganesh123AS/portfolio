import type { ReactElement } from "react";

import type { FieldProps } from "@/core/kyc/field-props";
import { Input } from "@/shared/ui/input";

import { FieldFrame } from "./field-frame";

const inputTypes = { any: "text", email: "email", phone: "tel" } as const;

export const TextField = (props: FieldProps<"text">): ReactElement => {
  const { field, value, onChange } = props;
  return (
    <FieldFrame {...props}>
      {(control) => (
        <Input
          {...control}
          type={inputTypes[field.pattern]}
          autoComplete="off"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
    </FieldFrame>
  );
};
