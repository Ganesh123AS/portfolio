import { cn } from "cn";
import { Download } from "lucide-react";
import { type ReactElement, useReducer } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { type ApplicationStep, firstStep, nextStep } from "@/core/workflow/application-workflow";
import { LocalLink } from "@/i18n/local-link";
import { ModelFrame } from "@/shared/three";
import { Button } from "@/shared/ui/button";
import { type Tone, toneClasses } from "@/shared/ui/tones";

import { LivingHeadline } from "./living-headline";
import { WorkflowCard } from "./workflow-card";

const tones: Readonly<Record<ApplicationStep, Tone>> = {
  draft: "marigold",
  submitted: "sky",
  "video-kyc": "sky",
  review: "sky",
  approved: "jade",
  rejected: "rose",
};

export function Hero({ id, content }: SectionProps<"hero">): ReactElement {
  const { t } = useTranslation("home");
  const [step, act] = useReducer(nextStep, firstStep);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="page pt-8 md:pt-12">
      <LivingHeadline id={`${id}-heading`} text={content.headline} />
      <p className="mt-4 font-display text-2xl leading-tight font-semibold text-balance md:text-4xl">
        {content.role}
      </p>
      <div className="mt-8 grid gap-x-10 gap-y-8 md:mt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="self-center">
          <p className="prose-width text-lg text-ink-soft">{content.profile}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild variant="main" size="lg">
              <LocalLink to="/work">{t("hero.seeWork")}</LocalLink>
            </Button>
            <Button asChild variant="outline" size="lg">
              <LocalLink to="/contact">{t("hero.contact")}</LocalLink>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={content.cv} download>
                <Download aria-hidden="true" />
                {t("hero.downloadCv")}
              </a>
            </Button>
          </div>
        </div>
        <div
          className={cn(
            "grid items-center gap-4 rounded-xl p-4 transition-colors duration-500 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:p-6",
            toneClasses[tones[step]],
          )}
        >
          <ModelFrame
            model="computer"
            label={t("hero.computer")}
            isEager
            className="w-full md:scale-105"
          />
          <WorkflowCard step={step} onAction={act} />
        </div>
      </div>
    </section>
  );
}
