import type { ReactElement } from "react";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";

export interface ContactFieldProps {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly problem: string | undefined;
  readonly kind: "text" | "email" | "long-text";
  readonly autoComplete?: string;
  readonly onChange: (value: string) => void;
}

export const ContactField = ({
  name,
  label,
  value,
  problem,
  kind,
  autoComplete,
  onChange,
}: ContactFieldProps): ReactElement => {
  const id = `contact-${name}`;
  const problemId = `${id}-problem`;
  const shared = {
    id,
    name,
    value,
    required: true,
    autoComplete,
    "aria-invalid": problem !== undefined,
    "aria-describedby": problem === undefined ? undefined : problemId,
  };

  return (
    <Field data-invalid={problem !== undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {kind === "long-text" ? (
        <Textarea
          {...shared}
          rows={6}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      ) : (
        <Input
          {...shared}
          type={kind}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
      <FieldError id={problemId}>{problem}</FieldError>
    </Field>
  );
};
