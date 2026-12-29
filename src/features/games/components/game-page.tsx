import Link from "next/link";
import { ArrowLeft, Code } from "lucide-react";
import { type ReactElement, type ReactNode, Suspense } from "react";
import { useTranslation } from "react-i18next";

import type { Game } from "@/core/content/types";
import { Button } from "@/shared/ui/button";
import { ErrorBoundary } from "@/shared/ui/error-boundary";
import { LoadingPanel } from "@/shared/ui/loading-panel";

import { gameSources } from "../game-sources";

export interface GamePageProps {
  readonly game: Game;
  readonly children: ReactNode;
}

export const GamePage = ({ game, children }: GamePageProps): ReactElement => {
  const { t } = useTranslation(["games", "common"]);
  return (
    <article className="page pt-6 pb-14">
      <Button asChild variant="link" className="-ml-3 px-3">
        <Link href="/games">
          <ArrowLeft aria-hidden="true" />
          {t("back")}
        </Link>
      </Button>
      <header className="mt-3 mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="section-title">{game.name}</h1>
        <p className="text-lg text-ink-soft">{t(`common:levels.${game.level}`)}</p>
      </header>
      <div className="min-h-[32rem]">
        <ErrorBoundary>
          <Suspense fallback={<LoadingPanel label={t("loading")} className="min-h-[32rem]" />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      </div>
      <section aria-labelledby="how-to-play" className="mt-10 border-t pt-8">
        <h2 id="how-to-play" className="text-2xl font-bold">
          {t("how")}
        </h2>
        <p className="prose-width mt-2 text-lg">{game.how}</p>
        <Button asChild variant="link" className="mt-3 px-0">
          <a href={gameSources[game.slug]}>
            <Code aria-hidden="true" />
            {t("source")}
          </a>
        </Button>
      </section>
    </article>
  );
};
