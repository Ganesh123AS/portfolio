import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  addField,
  type FormDefinition,
  formDefinitionSchema,
  readFormDefinition,
} from "@/core/kyc/form-definition";

import { createExtraField, createSampleForm, extraFieldName } from "./sample";

export interface DefinitionText {
  readonly text: string;
  readonly problem: string | undefined;
  readonly canAddField: boolean;
  readonly change: (text: string) => void;
  readonly addField: () => void;
  readonly restore: () => void;
}

export function useSampleDefinition(): FormDefinition {
  const { t } = useTranslation("lab");
  const [definition] = useState<FormDefinition>(() =>
    formDefinitionSchema.parse(createSampleForm(t)),
  );
  return definition;
}

export function useDefinitionText(onDefine: (definition: FormDefinition) => void): DefinitionText {
  const { t } = useTranslation("lab");
  const [text, setText] = useState<string>(() => JSON.stringify(createSampleForm(t), null, 2));
  const check = readFormDefinition(text);

  function change(next: string): void {
    setText(next);
    const result = readFormDefinition(next);
    if (result.ok) onDefine(result.definition);
  }

  return {
    text,
    problem: check.ok ? undefined : check.problem,
    canAddField:
      check.ok && check.definition.fields.every((field) => field.name !== extraFieldName),
    change,
    addField() {
      change(addField(text, createExtraField(t)));
    },
    restore() {
      change(JSON.stringify(createSampleForm(t), null, 2));
    },
  };
}
