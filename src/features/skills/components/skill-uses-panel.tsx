import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SkillUse } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";

export interface SkillUsesPanelProps {
  readonly skill: string;
  readonly uses: readonly SkillUse[];
}

const kinds = ["job", "project"] as const;

export function SkillUsesPanel({ skill, uses }: SkillUsesPanelProps): ReactElement {
  const { t } = useTranslation("home");
  return (
    <aside
      aria-live="polite"
      aria-label={t("skills.where")}
      className="inverse sticky bottom-3 max-h-[45svh] overflow-y-auto rounded-xl p-5 lg:top-24 lg:bottom-auto lg:max-h-[calc(100svh-8rem)] lg:p-8"
    >
      <p>{t("skills.where")}</p>
      <h3 className="mt-1 text-3xl leading-tight font-bold lg:text-5xl">{skill}</h3>
      {kinds.map((kind) => {
        const matches = uses.filter((use) => use.kind === kind);
        if (matches.length === 0) return null;
        return (
          <div key={kind} className="mt-4 lg:mt-7">
            <h4 className="font-semibold">{t(`skills.${kind}`)}</h4>
            <ul className="flex flex-wrap gap-x-5 lg:block">
              {matches.map((use) => (
                <li key={use.name} className="lg:border-b lg:last:border-0">
                  <LocalLink
                    to={use.to}
                    className="group flex min-h-11 items-center justify-between gap-3 text-lg underline-offset-4 hover:underline"
                  >
                    {use.name}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-5 group-hover:translate-x-1 motion-safe:transition-transform max-lg:hidden"
                    />
                  </LocalLink>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </aside>
  );
}
