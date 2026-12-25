import type { ReactElement } from "react";
import { data } from "react-router";

import { contactSender } from "@/composition/contact";
import { sitePageReader } from "@/composition/content";
import { pageNameFromPathname } from "@/core/content/pages";
import type { SitePage as SitePageContent } from "@/core/content/types";
import { defaultLocale, type InEveryLocale, inEveryLocale } from "@/core/locale";
import { ContactSenderContext } from "@/features/contact";
import { useLocale } from "@/i18n/use-locale";
import { PageIntro } from "@/shared/ui/page-intro";

import { createPageSection } from "../page-sections";
import { buildMeta, hiddenPageMeta } from "../seo";
import { toPageTitle, usePageTitle } from "../use-page-title";
import type { Route } from "./+types/site-page";

export { neverReload as shouldRevalidate } from "../never-reload";

interface SitePageData {
  readonly page: InEveryLocale<SitePageContent>;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ url }: Route.LoaderArgs): SitePageData {
  const name = pageNameFromPathname(url.pathname);
  if (name === undefined) throw data(null, { status: 404 });
  return { page: inEveryLocale((locale) => sitePageReader.getPage(locale, name)) };
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const page = loaderData.page[defaultLocale];
  return buildMeta({
    path: `/${page.name}`,
    title: toPageTitle(page.heading),
    description: page.intro,
    kind: "page",
  });
}

export default function SitePage({ loaderData }: Route.ComponentProps): ReactElement {
  const { name, heading, intro, sections } = loaderData.page[useLocale()];
  usePageTitle(toPageTitle(heading));
  return (
    <ContactSenderContext value={contactSender}>
      <PageIntro seed={name} heading={heading} intro={intro} />
      {sections.map((section) => createPageSection(section))}
    </ContactSenderContext>
  );
}
