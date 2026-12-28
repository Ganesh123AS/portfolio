import { cn } from "cn";
import { Check } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { CaseStudy } from "@/core/content/types";

type Options = NonNullable<NonNullable<CaseStudy["hardestPart"]>["options"]>;

export interface DecisionOptionsProps {
  readonly options: Options;
}

export const DecisionOptions = ({ options }: DecisionOptionsProps): ReactElement => {
  const { t } = useTranslation("caseStudy");
  return (
    <ul className="max-w-3xl border-b">
      {options.map((option) => (
        <li
          key={option.name}
          className={cn(
            "grid gap-x-8 gap-y-1 border-t p-4 md:grid-cols-2",
            option.isChosen ? "bg-card" : "text-ink-soft",
          )}
        >
          <div>
            <p className="font-semibold">{option.name}</p>
            {option.isChosen && (
              <p className="mt-1 flex items-center gap-1.5 font-semibold text-engrave">
                <Check aria-hidden="true" className="size-4" />
                {t("chosen")}
              </p>
            )}
          </div>
          <p>{option.result}</p>
        </li>
      ))}
    </ul>
  );
};
