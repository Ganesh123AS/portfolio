import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { demoReader } from "@/composition/content";
import { demoIds } from "@/core/lab/demos";
import { defaultLocale, inEveryLocale, type Locale } from "@/core/locale";
import { loadMessages } from "@/i18n/load-messages";

import { type DemoContent, DemoView } from "../../_site/demo-view";
import { toPageTitle } from "../../_site/page-title";
import { buildMetadata, type PageSeo } from "../../_site/seo";
import { StructuredData } from "../../_site/structured-data";

export const dynamicParams = false;

interface SlugParams {
  readonly slug: string;
}

export interface DemoProps {
  readonly params: Promise<SlugParams>;
}

export const generateStaticParams = (): SlugParams[] => {
  return demoIds.map((slug) => ({ slug }));
};

const readContent = (locale: Locale, slug: string): DemoContent => {
  const demo = demoReader.getDemo(locale, slug);
  if (demo === undefined) notFound();
  return { demo, messages: loadMessages(locale, ["common", "lab"]) };
};

const describe = ({ demo }: DemoContent): PageSeo => {
  return {
    path: `/lab/${demo.slug}`,
    name: demo.name,
    title: toPageTitle(demo.name, demo.search),
    description: demo.search?.description ?? demo.proves,
    kind: "demo",
  };
};

export const generateMetadata = async ({ params }: DemoProps): Promise<Metadata> => {
  return buildMetadata(describe(readContent(defaultLocale, (await params).slug)));
};

const Demo = async ({ params }: DemoProps): Promise<ReactElement> => {
  const { slug } = await params;
  const content = inEveryLocale((locale) => readContent(locale, slug));
  return (
    <>
      <StructuredData page={describe(content[defaultLocale])} />
      <DemoView content={content} />
    </>
  );
};

export default Demo;
