import { ArrowLeft, Code, FlaskConical, RotateCcw } from "lucide-react";
import { Fragment, type ReactElement, type ReactNode, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Demo } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Button } from "@/shared/ui/button";

import { demoSources } from "../demo-sources";

export interface DemoPageProps {
  readonly demo: Demo;
  readonly children: ReactNode;
}

export function DemoPage({ demo, children }: DemoPageProps): ReactElement {
  const { t } = useTranslation("lab");
  const [run, setRun] = useState<number>(0);

  return (
    <article>
      <header className="border-b">
        <div className="page pt-6 pb-8">
          <Button asChild variant="link" className="-ml-3 px-3">
            <LocalLink to="/lab">
              <ArrowLeft aria-hidden="true" />
              {t("back")}
            </LocalLink>
          </Button>
          <h1 className="section-title mt-4">{demo.name}</h1>
          <p className="prose-width mt-3 text-xl">{demo.proves}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="flex items-center gap-2 font-semibold text-hold">
              <FlaskConical aria-hidden="true" className="size-5" />
              {t("sample")}
            </p>
            <Button asChild variant="link" className="px-0">
              <a href={demoSources[demo.slug]}>
                <Code aria-hidden="true" />
                {t("source")}
              </a>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setRun((current) => current + 1);
              }}
            >
              <RotateCcw aria-hidden="true" />
              {t("reset")}
            </Button>
          </div>
        </div>
      </header>
      <div className="page min-h-[40rem] py-10 md:py-12">
        <Suspense
          fallback={
            <p role="status" className="text-ink-soft">
              {t("loading")}
            </p>
          }
        >
          <Fragment key={run}>{children}</Fragment>
        </Suspense>
      </div>
    </article>
  );
}
