import type { ReactElement } from "react";
import { data } from "react-router";

import { contactSender } from "@/composition/contact";
import { sitePageReader } from "@/composition/content";
import { pageNameFromPathname } from "@/core/content/pages";
import type { SitePage as SitePageContent } from "@/core/content/types";
import { type Locale, localeFromPathname } from "@/core/locale";
import { ContactSenderContext } from "@/features/contact";
import { PageIntro } from "@/shared/ui/page-intro";

import { createPageSection } from "../page-sections";
import { buildMeta, hiddenPageMeta } from "../seo";
import type { Route } from "./+types/site-page";

export { reloadOnLanguageChange as shouldRevalidate } from "../reload-on-language-change";

interface SitePageData {
  readonly locale: Locale;
  readonly page: SitePageContent;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ url }: Route.LoaderArgs): SitePageData {
  const locale = localeFromPathname(url.pathname);
  const name = pageNameFromPathname(url.pathname);
  if (name === undefined) throw data(null, { status: 404 });
  return { locale, page: sitePageReader.getPage(locale, name) };
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const { locale, page } = loaderData;
  return buildMeta({
    locale,
    path: `/${page.name}`,
    title: `${page.heading} | Ganesh Bhatt`,
    description: page.intro,
    kind: "page",
  });
}

export default function SitePage({ loaderData }: Route.ComponentProps): ReactElement {
  const { name, heading, intro, sections } = loaderData.page;
  return (
    <ContactSenderContext value={contactSender}>
      <PageIntro seed={name} heading={heading} intro={intro} />
      {sections.map((section) => createPageSection(section))}
    </ContactSenderContext>
  );
}
