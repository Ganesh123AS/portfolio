import type { ReactElement } from "react";

import { homePageReader } from "@/composition/content";
import type { HomePage } from "@/core/content/types";
import { defaultLocale, type InEveryLocale, inEveryLocale } from "@/core/locale";
import { useLocale } from "@/i18n/use-locale";

import { createHomeSection } from "../home-sections";
import { buildMeta, hiddenPageMeta } from "../seo";
import { usePageTitle } from "../use-page-title";
import type { Route } from "./+types/home";

export { neverReload as shouldRevalidate } from "../never-reload";

interface HomeData {
  readonly page: InEveryLocale<HomePage>;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader(): HomeData {
  return { page: inEveryLocale((locale) => homePageReader.getHomePage(locale)) };
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const page = loaderData.page[defaultLocale];
  return buildMeta({
    path: "/",
    title: page.title,
    description: page.description,
    kind: "profile",
  });
}

export default function Home({ loaderData }: Route.ComponentProps): ReactElement {
  const page = loaderData.page[useLocale()];
  usePageTitle(page.title);
  return <>{page.sections.map((section) => createHomeSection(section))}</>;
}
