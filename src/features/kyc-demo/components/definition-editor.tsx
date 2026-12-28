import { Check, Plus, RotateCcw, TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";

import type { DefinitionText } from "../use-definition";

export interface DefinitionEditorProps {
  readonly definition: DefinitionText;
}

export const DefinitionEditor = ({ definition }: DefinitionEditorProps): ReactElement => {
  const { t } = useTranslation("lab");
  const { text, problem, canAddField } = definition;

  return (
    <section aria-labelledby="definition-title" className="min-w-0">
      <h2 id="definition-title" className="text-2xl font-bold">
        {t("kyc.editor.title")}
      </h2>
      <p className="mt-2 text-ink-soft">{t("kyc.editor.intro")}</p>
      <Textarea
        lang="en"
        spellCheck={false}
        autoCapitalize="none"
        autoComplete="off"
        aria-label={t("kyc.editor.label")}
        aria-invalid={problem !== undefined}
        aria-describedby="definition-status"
        className="mt-4 h-[32rem] resize-y font-mono text-[0.9375rem] leading-relaxed [field-sizing:fixed]"
        value={text}
        onChange={(event) => {
          definition.change(event.target.value);
        }}
      />
      <div id="definition-status" role="status" className="mt-3 min-h-12">
        {problem === undefined ? (
          <p className="flex gap-2.5 text-engrave">
            <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            {t("kyc.editor.works")}
          </p>
        ) : (
          <div className="flex gap-2.5 text-stamp">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold">{t("kyc.editor.broken")}</p>
              <p lang="en" className="font-mono text-[0.9375rem] break-words">
                {problem}
              </p>
            </div>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button variant="outline" disabled={!canAddField} onClick={definition.addField}>
          <Plus aria-hidden="true" />
          {t("kyc.editor.addField")}
        </Button>
        <Button variant="ghost" onClick={definition.restore}>
          <RotateCcw aria-hidden="true" />
          {t("kyc.editor.restore")}
        </Button>
      </div>
    </section>
  );
};
