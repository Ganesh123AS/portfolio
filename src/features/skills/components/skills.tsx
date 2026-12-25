import { cn } from "cn";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Section } from "@/shared/ui/section";

import { SkillUsesPanel } from "./skill-uses-panel";

const chip = "inline-flex min-h-11 items-center rounded-full border px-4 font-medium";

export function Skills({ id, content }: SectionProps<"skills">): ReactElement {
  const { t } = useTranslation("home");
  const { groups, uses } = content;
  const skills = groups.flatMap((group) => group.items);
  const isProven = (skill: string): boolean => (uses[skill]?.length ?? 0) > 0;
  const [chosen, setChosen] = useState<string | undefined>(() => skills.find(isProven));

  return (
    <Section id={id} heading={content.heading} intro={t("skills.hint")}>
      <div className="mt-10 gap-x-12 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
        <div className="space-y-9 pb-9">
          {groups.map((group) => (
            <div key={group.name}>
              <h3 className="text-2xl font-bold">{group.name}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <li key={skill}>
                    {isProven(skill) ? (
                      <button
                        type="button"
                        aria-pressed={skill === chosen}
                        className={cn(
                          chip,
                          "border-engrave transition-colors hover:bg-surface aria-pressed:bg-panel aria-pressed:text-on-panel",
                        )}
                        onClick={() => {
                          setChosen(skill);
                        }}
                      >
                        {skill}
                      </button>
                    ) : (
                      <span className={cn(chip, "border-dashed text-ink-soft")}>{skill}</span>
                    )}
                  </li>
                ))}
              </ul>
              {group.proof !== undefined && (
                <p className="mt-2 text-ink-soft">
                  {t("skills.proof")}{" "}
                  <LocalLink
                    to={group.proof.to}
                    className="inline-flex min-h-11 items-center font-semibold text-engrave underline underline-offset-4"
                  >
                    {group.proof.label}
                  </LocalLink>
                </p>
              )}
            </div>
          ))}
        </div>
        {chosen !== undefined && <SkillUsesPanel skill={chosen} uses={uses[chosen] ?? []} />}
      </div>
    </Section>
  );
}
