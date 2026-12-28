import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { sitePageReader } from "@/composition/content";
import type { SitePage as SitePageContent } from "@/core/content/types";
import { type PageName, pageNameFromPathname, pageNames } from "@/core/content/pages";
import { defaultLocale, inEveryLocale } from "@/core/locale";

import { toPageTitle } from "../_site/page-title";
import { buildMetadata, type PageLink, type PageSeo } from "../_site/seo";
import { SitePageView } from "../_site/site-page-view";
import { StructuredData } from "../_site/structured-data";

export const dynamicParams = false;

type SitePageSection = SitePageContent["sections"][number];

interface PageParams {
  readonly page: string;
}

export interface SitePageProps {
  readonly params: Promise<PageParams>;
}

export const generateStaticParams = (): PageParams[] => {
  return pageNames.map((page) => ({ page }));
};

const pageKinds: Readonly<Record<PageName, PageSeo["kind"]>> = {
  work: "collection",
  lab: "collection",
  games: "collection",
  experience: "page",
  skills: "page",
  contact: "contact",
};

const listItems = (section: SitePageSection): readonly PageLink[] => {
  if (section.kind === "lab") {
    return section.content.demos.map(({ name, slug }) => ({ name, path: `/lab/${slug}` }));
  }
  if (section.kind === "games") {
    return section.content.games.map(({ name, slug }) => ({ name, path: `/games/${slug}` }));
  }
  if (section.kind === "work") {
    return section.content.projects
      .filter(({ tier }) => tier === "case-study")
      .map(({ name, slug }) => ({ name, path: `/work/${slug}` }));
  }
  return [];
};

const readName = async (params: Promise<PageParams>): Promise<PageName> => {
  return pageNameFromPathname(`/${(await params).page}`) ?? notFound();
};

const describe = (name: PageName): PageSeo => {
  const { heading, intro, search, sections } = sitePageReader.getPage(defaultLocale, name);
  return {
    path: `/${name}`,
    name: heading,
    title: toPageTitle(heading, search),
    description: search?.description ?? intro,
    kind: pageKinds[name],
    items: sections.flatMap(listItems),
  };
};

export const generateMetadata = async ({ params }: SitePageProps): Promise<Metadata> => {
  return buildMetadata(describe(await readName(params)));
};

const SitePage = async ({ params }: SitePageProps): Promise<ReactElement> => {
  const name = await readName(params);
  return (
    <>
      <StructuredData page={describe(name)} />
      <SitePageView page={inEveryLocale((locale) => sitePageReader.getPage(locale, name))} />
    </>
  );
};

export default SitePage;
