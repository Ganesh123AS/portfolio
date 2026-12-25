import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { sitePageReader } from "@/composition/content";
import { type PageName, pageNameFromPathname, pageNames } from "@/core/content/pages";
import { defaultLocale, inEveryLocale } from "@/core/locale";

import { toPageTitle } from "../_site/page-title";
import { buildMetadata, type PageSeo } from "../_site/seo";
import { SitePageView } from "../_site/site-page-view";
import { StructuredData } from "../_site/structured-data";

export const dynamicParams = false;

interface PageParams {
  readonly page: string;
}

export interface SitePageProps {
  readonly params: Promise<PageParams>;
}

export function generateStaticParams(): PageParams[] {
  return pageNames.map((page) => ({ page }));
}

async function readName(params: Promise<PageParams>): Promise<PageName> {
  return pageNameFromPathname(`/${(await params).page}`) ?? notFound();
}

function describe(name: PageName): PageSeo {
  const { heading, intro } = sitePageReader.getPage(defaultLocale, name);
  return { path: `/${name}`, title: toPageTitle(heading), description: intro, kind: "page" };
}

export async function generateMetadata({ params }: SitePageProps): Promise<Metadata> {
  return buildMetadata(describe(await readName(params)));
}

export default async function SitePage({ params }: SitePageProps): Promise<ReactElement> {
  const name = await readName(params);
  return (
    <>
      <StructuredData page={describe(name)} />
      <SitePageView page={inEveryLocale((locale) => sitePageReader.getPage(locale, name))} />
    </>
  );
}
