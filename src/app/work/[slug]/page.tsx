import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { caseStudyReader } from "@/composition/content";
import { defaultLocale, inEveryLocale, type Locale } from "@/core/locale";

import { type CaseStudyContent, CaseStudyView } from "../../_site/case-study-view";
import { toPageTitle } from "../../_site/page-title";
import { buildMetadata, type PageSeo } from "../../_site/seo";
import { StructuredData } from "../../_site/structured-data";

export const dynamicParams = false;

interface SlugParams {
  readonly slug: string;
}

export interface CaseStudyProps {
  readonly params: Promise<SlugParams>;
}

export const generateStaticParams = (): SlugParams[] => {
  return caseStudyReader.listCaseStudySlugs().map((slug) => ({ slug }));
};

const readContent = (locale: Locale, slug: string): CaseStudyContent => {
  const project = caseStudyReader.getCaseStudy(locale, slug);
  const next = caseStudyReader.getNextCaseStudy(locale, slug);
  if (project === undefined || next === undefined) notFound();
  return { project, next };
};

const describe = ({ project }: CaseStudyContent): PageSeo => {
  return {
    path: `/work/${project.slug}`,
    name: project.name,
    title: toPageTitle(project.name, project.search),
    description: project.search?.description ?? project.summary,
    kind: "article",
  };
};

export const generateMetadata = async ({ params }: CaseStudyProps): Promise<Metadata> => {
  return buildMetadata(describe(readContent(defaultLocale, (await params).slug)));
};

const CaseStudy = async ({ params }: CaseStudyProps): Promise<ReactElement> => {
  const { slug } = await params;
  const content = inEveryLocale((locale) => readContent(locale, slug));
  return (
    <>
      <StructuredData page={describe(content[defaultLocale])} />
      <CaseStudyView content={content} />
    </>
  );
};

export default CaseStudy;
