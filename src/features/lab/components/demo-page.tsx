import Link from "next/link";
import { ArrowLeft, Code, FlaskConical, RotateCcw } from "lucide-react";
import { type ReactElement, type ReactNode, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Demo } from "@/core/content/types";
import { Button } from "@/shared/ui/button";
import { ErrorBoundary } from "@/shared/ui/error-boundary";
import { LoadingPanel } from "@/shared/ui/loading-panel";

import { demoSources } from "../demo-sources";

export interface DemoPageProps {
  readonly demo: Demo;
  readonly children: ReactNode;
}

export const DemoPage = ({ demo, children }: DemoPageProps): ReactElement => {
  const { t } = useTranslation("lab");
  const [run, setRun] = useState<number>(0);

  return (
    <article>
      <header className="border-b">
        <div className="page pt-6 pb-8">
          <Button asChild variant="link" className="-ml-3 px-3">
            <Link href="/lab">
              <ArrowLeft aria-hidden="true" />
              {t("back")}
            </Link>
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
        <ErrorBoundary key={run}>
          <Suspense fallback={<LoadingPanel label={t("loading")} className="min-h-[32rem]" />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      </div>
    </article>
  );
};
