import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";

import SitePage from "@/app/[page]/page";
import { SiteShell } from "@/app/_site/site-shell";
import Game from "@/app/games/[slug]/page";
import Demo from "@/app/lab/[slug]/page";
import NotFound from "@/app/not-found";
import Home from "@/app/page";
import CaseStudy from "@/app/work/[slug]/page";
import { pageNames } from "@/core/content/pages";
import { defaultLocale, inEveryLocale, type Locale } from "@/core/locale";
import { loadMessages } from "@/i18n/load-messages";

import { goTo, navigationModule, PageNotFound } from "./navigation";

const messages = inEveryLocale((locale) => loadMessages(locale, ["common", "home", "caseStudy"]));

const openPage = async (path: string): Promise<ReactElement> => {
  const [, first = "", slug] = path.split("/");
  if (first === "") return <Home />;
  if (slug === undefined) return SitePage({ params: Promise.resolve({ page: first }) });
  const params = Promise.resolve({ slug });
  if (first === "games") return Game({ params });
  return first === "work" ? CaseStudy({ params }) : Demo({ params });
};

const openPageOrExplain = async (path: string): Promise<ReactElement> => {
  try {
    return await openPage(path);
  } catch (error) {
    if (error instanceof PageNotFound) return <NotFound />;
    throw error;
  }
};

export const renderSite = async (
  path: string,
  locale: Locale = defaultLocale,
): Promise<RenderResult> => {
  const paths = [...new Set(["/", ...pageNames.map((name) => `/${name}`), path])];
  const pages = new Map(
    await Promise.all(paths.map(async (each) => [each, await openPageOrExplain(each)] as const)),
  );

  const Site = (): ReactElement => {
    const page = pages.get(navigationModule.usePathname());
    return <SiteShell messages={messages}>{page}</SiteShell>;
  };

  document.documentElement.lang = locale;
  goTo(path);
  return render(<Site />);
};
