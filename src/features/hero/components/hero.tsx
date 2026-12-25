import { Download } from "lucide-react";
import { type ReactElement, useReducer } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { firstStep, nextStep } from "@/core/workflow/application-workflow";
import { LocalLink } from "@/i18n/local-link";
import { Guilloche } from "@/shared/guilloche";
import { ModelFrame } from "@/shared/three";
import { Button } from "@/shared/ui/button";

import { WorkflowCard } from "./workflow-card";

export function Hero({ id, content }: SectionProps<"hero">): ReactElement {
  const { t } = useTranslation("home");
  const [step, act] = useReducer(nextStep, firstStep);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="overflow-hidden">
      <div className="page grid items-center gap-x-10 gap-y-8 py-10 md:py-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
        <div>
          <h1 id={`${id}-heading`} className="hero-title">
            {content.headline}
          </h1>
          <p className="mt-6 text-xl font-semibold">{content.role}</p>
          <p className="prose-width mt-3 text-lg text-ink-soft">{content.proof}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="main" size="lg">
              <LocalLink to="/#work">{t("hero.seeWork")}</LocalLink>
            </Button>
            <Button asChild variant="outline" size="lg">
              <LocalLink to="/#contact">{t("hero.contact")}</LocalLink>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={content.cv} download>
                <Download aria-hidden="true" />
                {t("hero.downloadCv")}
              </a>
            </Button>
          </div>
        </div>
        <div className="relative isolate">
          <Guilloche
            seed={`application-${step}`}
            detail="large"
            isDrawn
            className="absolute top-[38%] left-1/2 -z-10 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 opacity-55 lg:top-1/2 lg:w-[122%] lg:max-w-none"
          />
          <ModelFrame
            model="computer"
            label={t("hero.computer")}
            isEager
            className="mx-auto w-full max-w-xl"
          />
          <WorkflowCard step={step} onAction={act} className="relative mx-auto -mt-3 max-w-lg" />
        </div>
      </div>
    </section>
  );
}
