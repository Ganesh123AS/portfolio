import { Plus, Trash2 } from "lucide-react";
import { type ReactElement, useRef } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";

import type { FieldProps } from "@/core/kyc/field-props";
import { emptyRow, problemKey } from "@/core/kyc/form-values";
import { localizeDigits } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";
import { FieldLegend, FieldSet } from "@/shared/ui/field";

import { fieldId } from "../field-id";
import { useRenderField } from "../render-field-context";
import { FieldNotes } from "./field-notes";

export const GroupField = ({
  path,
  field,
  value,
  problems,
  mark,
  onChange,
}: FieldProps<"group">): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const renderField = useRenderField();
  const addButton = useRef<HTMLButtonElement>(null);
  const notesId = `${fieldId(path)}-notes`;
  const isFull = value.length >= field.most;

  return (
    <FieldSet className="gap-4" aria-describedby={notesId}>
      <FieldLegend variant="label" className="mb-1 text-base">
        {field.label}
      </FieldLegend>
      <FieldNotes id={notesId} mark={mark} problem={undefined} />
      {value.map((row, index) => {
        const name = t("kyc.form.row", {
          label: field.label,
          position: localizeDigits(index + 1, locale),
        });
        return (
          <div
            key={index}
            role="group"
            aria-label={name}
            className="space-y-4 rounded-md border bg-paper p-4"
          >
            {field.fields.map((inner) =>
              renderField({
                kind: inner.kind,
                path: problemKey(path, index, inner.name),
                field: inner,
                value: row[inner.name] ?? "",
                problems,
                mark: undefined,
                onChange: (next: string) => {
                  onChange(
                    value.map((item, place) =>
                      place === index ? { ...item, [inner.name]: next } : item,
                    ),
                  );
                },
              }),
            )}
            {value.length > 1 && (
              <Button
                variant="ghost"
                onClick={() => {
                  flushSync(() => {
                    onChange(value.filter((_, place) => place !== index));
                  });
                  addButton.current?.focus();
                }}
              >
                <Trash2 aria-hidden="true" />
                {t("kyc.form.removeRow")}
                <span className="sr-only">: {name}</span>
              </Button>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Button
          ref={addButton}
          variant="outline"
          aria-disabled={isFull}
          aria-describedby={`${notesId}-limit`}
          className="aria-disabled:opacity-50"
          onClick={() => {
            if (!isFull) onChange([...value, emptyRow(field.fields)]);
          }}
        >
          <Plus aria-hidden="true" />
          {t("kyc.form.addRow")}
        </Button>
        <p id={`${notesId}-limit`} className="text-ink-soft">
          {t("kyc.form.addRowLimit", { most: localizeDigits(field.most, locale) })}
        </p>
      </div>
    </FieldSet>
  );
};
