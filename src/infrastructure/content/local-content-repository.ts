import { site as en } from "@/content/en/site";
import { site as ne } from "@/content/ne/site";
import type {
  CaseStudyReader,
  HomePageReader,
  SitePageReader,
} from "@/core/content/content-repository";
import type { PageName } from "@/core/content/pages";
import { isPersonalProject } from "@/core/content/projects";
import { siteSourceSchema } from "@/core/content/schemas";
import type {
  CaseStudyProject,
  CaseStudySummary,
  HomePage,
  Project,
  ProjectSummary,
  SectionConfig,
  SectionSource,
  SitePage,
  SiteSource,
} from "@/core/content/types";
import { defaultLocale, type Locale } from "@/core/locale";

export type ContentByLocale = Readonly<Record<Locale, unknown>>;

function isCaseStudy(project: Project): project is CaseStudyProject {
  return project.tier === "case-study";
}

function summarizeCaseStudy(project: CaseStudyProject): CaseStudySummary {
  const { caseStudy: _caseStudy, ...summary } = project;
  return summary;
}

function summarize(project: Project): ProjectSummary {
  return isCaseStudy(project) ? summarizeCaseStudy(project) : project;
}

function listProjects({ pages }: SiteSource): readonly Project[] {
  return pages.work.sections.flatMap((section) =>
    section.kind === "work" ? section.content.projects : [],
  );
}

export class LocalContentRepository implements HomePageReader, SitePageReader, CaseStudyReader {
  readonly #sites: Readonly<Record<Locale, SiteSource>>;

  constructor(content: ContentByLocale = { en, ne }) {
    this.#sites = {
      en: siteSourceSchema.parse(content.en),
      ne: siteSourceSchema.parse(content.ne),
    };
  }

  getHomePage(locale: Locale): HomePage {
    const { home } = this.#sites[locale];
    return { ...home, sections: this.#fillSections(locale, home.sections) };
  }

  getPage(locale: Locale, name: PageName): SitePage {
    const page = this.#sites[locale].pages[name];
    return { ...page, name, sections: this.#fillSections(locale, page.sections) };
  }

  getCaseStudy(locale: Locale, slug: string): CaseStudyProject | undefined {
    return this.#caseStudies(locale).find((project) => project.slug === slug);
  }

  getNextCaseStudy(locale: Locale, slug: string): CaseStudySummary | undefined {
    const projects = this.#caseStudies(locale);
    const index = projects.findIndex((project) => project.slug === slug);
    const next = index === -1 ? undefined : projects[(index + 1) % projects.length];
    return next && summarizeCaseStudy(next);
  }

  listCaseStudySlugs(): readonly string[] {
    return this.#caseStudies(defaultLocale).map((project) => project.slug);
  }

  #caseStudies(locale: Locale): readonly CaseStudyProject[] {
    return listProjects(this.#sites[locale]).filter(isCaseStudy);
  }

  #fillSections(locale: Locale, sections: readonly SectionSource[]): readonly SectionConfig[] {
    const projects = listProjects(this.#sites[locale]).map(summarize);
    return sections.map((section): SectionConfig => {
      if (section.kind === "work") {
        return { ...section, content: { ...section.content, projects } };
      }
      if (section.kind === "highlights") {
        const highlighted = projects.filter((project) => !isPersonalProject(project));
        return { ...section, content: { ...section.content, projects: highlighted } };
      }
      return section;
    });
  }
}
