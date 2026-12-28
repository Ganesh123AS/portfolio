import Link from "next/link";
import { Download } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { ModelFrame } from "@/shared/three";
import { ArrowLink } from "@/shared/ui/arrow-link";
import { Button } from "@/shared/ui/button";

import { CodeRain } from "./code-rain";
import { IntroCurtain } from "./intro-curtain";
import { LivingHeadline } from "./living-headline";
import { ToolRows } from "./tool-rows";

export const Hero = ({ id, content }: SectionProps<"hero">): ReactElement => {
  const { t } = useTranslation("home");
  return (
    <section id={id} aria-labelledby={`${id}-heading`}>
      <IntroCurtain name={content.headline} />
      <div className="tilt-stage">
        <div className="tilt-away">
          <div className="page enter pt-8 pb-10">
            <div className="grid gap-y-6 xl:*:col-start-1 xl:*:row-start-1">
              <LivingHeadline
                id={`${id}-heading`}
                text={content.headline}
                className="reflect first-name-title max-xl:mb-4"
              />
              <p className="font-display text-2xl leading-tight font-semibold text-balance md:text-3xl xl:mt-5 xl:max-w-90 xl:self-start xl:justify-self-end xl:text-right">
                {content.role}
              </p>
              <p className="max-w-[66ch] text-lg xl:max-w-[42%] xl:self-end xl:text-base">
                {content.profile}
              </p>
            </div>
            <div className="mt-10 grid items-center gap-x-12 gap-y-8 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="flex flex-wrap items-center gap-3">
                <ArrowLink href="/work">{t("hero.seeWork")}</ArrowLink>
                <Button asChild variant="outline" size="lg">
                  <Link href="/contact">{t("hero.contact")}</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href={content.cv} download>
                    <Download aria-hidden="true" />
                    {t("hero.downloadCv")}
                  </a>
                </Button>
              </div>
              <div className="code-stage relative overflow-hidden rounded-xl">
                <CodeRain />
                <ModelFrame
                  model="computer"
                  label={t("hero.computer")}
                  isEager
                  className="relative mx-auto w-full max-w-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToolRows />
    </section>
  );
};
