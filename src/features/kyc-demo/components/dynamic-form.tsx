import { CircleCheck } from "lucide-react";
import type { ReactElement, SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";

import { type FormState, visibleValues } from "@/core/kyc/form-state";
import { checkValues, type FieldValue, isVisible } from "@/core/kyc/form-values";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";

import { fieldId } from "../field-id";
import { useRenderField } from "../render-field-context";

export interface DynamicFormProps {
  readonly form: FormState;
  readonly onChange: (name: string, value: FieldValue) => void;
  readonly onCheck: () => void;
}

export const DynamicForm = ({ form, onChange, onCheck }: DynamicFormProps): ReactElement => {
  const { t } = useTranslation("lab");
  const renderField = useRenderField();
  const { definition, values, problems, marks, isComplete } = form;

  const check = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    flushSync(onCheck);
    const [first] = Object.keys(checkValues(definition, values));
    if (first !== undefined) document.getElementById(fieldId(first))?.focus();
  };

  return (
    <form
      noValidate
      aria-labelledby="form-title"
      className="rounded-lg border bg-card p-5 md:p-6"
      onSubmit={check}
    >
      <h2 id="form-title" className="mb-6 text-2xl font-bold">
        {definition.title}
      </h2>
      <FieldGroup className="gap-6">
        {definition.fields
          .filter((field) => isVisible(field, values))
          .map((field) =>
            renderField({
              kind: field.kind,
              path: field.name,
              field,
              value: values[field.name] ?? "",
              problems,
              mark: marks[field.name],
              onChange: (value: FieldValue) => {
                onChange(field.name, value);
              },
            }),
          )}
        <Button type="submit" variant="main" size="lg" className="w-fit">
          {t("kyc.form.check")}
        </Button>
      </FieldGroup>
      <div role="status" className="mt-6 empty:hidden">
        {isComplete && (
          <>
            <p className="flex items-center gap-2.5 font-display text-2xl font-bold text-engrave">
              <CircleCheck aria-hidden="true" className="size-6" />
              {t("kyc.form.complete")}
            </p>
            <p className="mt-1">{t("kyc.form.notSent")}</p>
            <pre className="mt-3 overflow-x-auto rounded-md border bg-paper p-4 font-mono text-[0.9375rem]">
              {JSON.stringify(visibleValues(form), null, 2)}
            </pre>
          </>
        )}
      </div>
    </form>
  );
};
