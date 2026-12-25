import { homePage as en } from "@/content/en/home";
import { homePage as ne } from "@/content/ne/home";
import type { CaseStudyReader, HomePageReader } from "@/core/content/content-repository";
import { homeSourceSchema } from "@/core/content/schemas";
import type {
  CaseStudyProject,
  HomePage,
  HomeSource,
  Project,
  ProjectSummary,
  SectionConfig,
} from "@/core/content/types";
import { defaultLocale, type Locale } from "@/core/locale";

export type ContentByLocale = Readonly<Record<Locale, unknown>>;

function isCaseStudy(project: Project): project is CaseStudyProject {
  return project.tier === "case-study";
}

function summarize(project: Project): ProjectSummary {
  if (!isCaseStudy(project)) return project;
  const { caseStudy: _caseStudy, ...summary } = project;
  return summary;
}

function toSection(section: HomeSource["sections"][number]): SectionConfig {
  if (section.kind !== "work") return section;
  const { content } = section;
  return { ...section, content: { ...content, projects: content.projects.map(summarize) } };
}

export class LocalContentRepository implements HomePageReader, CaseStudyReader {
  readonly #pages: Readonly<Record<Locale, HomeSource>>;

  constructor(content: ContentByLocale = { en, ne }) {
    this.#pages = {
      en: homeSourceSchema.parse(content.en),
      ne: homeSourceSchema.parse(content.ne),
    };
  }

  getHomePage(locale: Locale): HomePage {
    const page = this.#pages[locale];
    return { ...page, sections: page.sections.map(toSection) };
  }

  getCaseStudy(locale: Locale, slug: string): CaseStudyProject | undefined {
    return this.#caseStudies(locale).find((project) => project.slug === slug);
  }

  listCaseStudySlugs(): readonly string[] {
    return this.#caseStudies(defaultLocale).map((project) => project.slug);
  }

  #caseStudies(locale: Locale): readonly CaseStudyProject[] {
    return this.#pages[locale].sections.flatMap((section) =>
      section.kind === "work" ? section.content.projects.filter(isCaseStudy) : [],
    );
  }
}
