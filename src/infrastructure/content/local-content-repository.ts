import { homePage as en } from "@/content/en/home";
import { homePage as ne } from "@/content/ne/home";
import type { CaseStudyReader, HomePageReader } from "@/core/content/content-repository";
import { homePageSchema } from "@/core/content/schemas";
import type { CaseStudyProject, HomePage, Project } from "@/core/content/types";
import { defaultLocale, type Locale } from "@/core/locale";

export type ContentByLocale = Readonly<Record<Locale, unknown>>;

function isCaseStudy(project: Project): project is CaseStudyProject {
  return project.tier === "case-study";
}

export class LocalContentRepository implements HomePageReader, CaseStudyReader {
  readonly #pages: Readonly<Record<Locale, HomePage>>;

  constructor(content: ContentByLocale = { en, ne }) {
    this.#pages = {
      en: homePageSchema.parse(content.en),
      ne: homePageSchema.parse(content.ne),
    };
  }

  getHomePage(locale: Locale): HomePage {
    return this.#pages[locale];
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
