import { type ReactElement, useReducer } from "react";
import { useTranslation } from "react-i18next";

import { startForm, updateForm } from "@/core/kyc/form-state";

import { type RenderField, RenderFieldContext } from "../render-field-context";
import { findSampleClient } from "../sample";
import { useClientLookup } from "../use-client-lookup";
import { useDefinitionText, useSampleDefinition } from "../use-definition";
import { ClientLookup } from "./client-lookup";
import { DefinitionEditor } from "./definition-editor";
import { DynamicForm } from "./dynamic-form";

export interface KycDemoProps {
  readonly createField: RenderField;
}

export const KycDemo = ({ createField }: KycDemoProps): ReactElement => {
  const { t } = useTranslation("lab");
  const [form, dispatch] = useReducer(updateForm, useSampleDefinition(), startForm);
  const definition = useDefinitionText((next) => {
    dispatch({ kind: "define", definition: next });
  });
  const lookup = useClientLookup(
    (code) => findSampleClient(code, t),
    (record) => {
      dispatch({ kind: "client-data", record });
    },
  );

  return (
    <RenderFieldContext value={createField}>
      <p className="prose-width text-lg">{t("kyc.hint")}</p>
      <div className="mt-8 grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-8">
          <ClientLookup
            status={lookup.status}
            definition={form.definition}
            loaded={form.loaded}
            onLoad={lookup.load}
          />
          <DynamicForm
            form={form}
            onChange={(name, value) => {
              dispatch({ kind: "change", name, value });
            }}
            onCheck={() => {
              dispatch({ kind: "check" });
            }}
          />
        </div>
        <DefinitionEditor definition={definition} />
      </div>
    </RenderFieldContext>
  );
};
