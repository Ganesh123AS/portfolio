import type { ReactElement } from "react";

import { contactSender } from "@/composition/contact";
import { homePageReader } from "@/composition/content";
import type { HomePage } from "@/core/content/types";
import { type Locale, localeFromPathname } from "@/core/locale";
import { ContactSenderContext } from "@/features/contact";

import { createSection } from "../sections";
import { buildMeta, hiddenPageMeta } from "../seo";
import type { Route } from "./+types/home";

export { reloadOnLanguageChange as shouldRevalidate } from "../reload-on-language-change";

interface HomeData {
  readonly locale: Locale;
  readonly page: HomePage;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ url }: Route.LoaderArgs): HomeData {
  const locale = localeFromPathname(url.pathname);
  return { locale, page: homePageReader.getHomePage(locale) };
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const { locale, page } = loaderData;
  return buildMeta({
    locale,
    path: "/",
    title: page.title,
    description: page.description,
    kind: "website",
  });
}

export default function Home({ loaderData }: Route.ComponentProps): ReactElement {
  return (
    <ContactSenderContext value={contactSender}>
      {loaderData.page.sections.map((section) => createSection(section))}
    </ContactSenderContext>
  );
}
