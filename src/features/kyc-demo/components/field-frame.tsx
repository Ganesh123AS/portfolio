import type { ReactElement, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { FieldProps } from "@/core/kyc/field-props";
import type { FieldKind } from "@/core/kyc/form-definition";
import { Field, FieldLabel } from "@/shared/ui/field";

import { fieldId } from "../field-id";
import { useProblemText } from "../use-problem-text";
import { FieldNotes } from "./field-notes";

export interface ControlProps {
  readonly id: string;
  readonly name: string;
  readonly required: boolean;
  readonly "aria-invalid": boolean;
  readonly "aria-describedby": string;
}

export interface FieldFrameProps extends Pick<
  FieldProps<Exclude<FieldKind, "group">>,
  "path" | "field" | "problems" | "mark"
> {
  readonly hint?: string;
  readonly children: (control: ControlProps) => ReactNode;
}

export const FieldFrame = ({
  path,
  field,
  problems,
  mark,
  hint,
  children,
}: FieldFrameProps): ReactElement => {
  const { t } = useTranslation("lab");
  const problem = useProblemText(field.kind, problems[path]);
  const id = fieldId(path);
  const notesId = `${id}-notes`;

  return (
    <Field className="gap-2">
      <FieldLabel htmlFor={id}>
        {field.label}
        {!field.required && (
          <span className="font-normal text-ink-soft">{t("kyc.form.optional")}</span>
        )}
      </FieldLabel>
      {children({
        id,
        name: path,
        required: field.required,
        "aria-invalid": problem !== undefined,
        "aria-describedby": notesId,
      })}
      <FieldNotes id={notesId} mark={mark} hint={hint} problem={problem} />
    </Field>
  );
};
