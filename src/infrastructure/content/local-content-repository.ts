import { site as en } from "@/content/en/site";
import { site as ne } from "@/content/ne/site";
import { pagePaths } from "@/content/page-paths";
import type {
  CaseStudyReader,
  DemoReader,
  GameReader,
  HomePageReader,
  SitePageReader,
} from "@/core/content/content-repository";
import type { PageName } from "@/core/content/pages";
import { isPersonalProject } from "@/core/content/projects";
import { siteSourceSchema } from "@/core/content/schemas";
import { mapSkillUses } from "@/core/content/skill-uses";
import type {
  CaseStudyProject,
  CaseStudySummary,
  Demo,
  Game,
  HomePage,
  Job,
  Project,
  ProjectSummary,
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

function listJobs({ pages }: SiteSource): readonly Job[] {
  return pages.experience.sections.flatMap((section) =>
    section.kind === "experience" ? section.content.jobs : [],
  );
}

export class LocalContentRepository
  implements HomePageReader, SitePageReader, DemoReader, GameReader, CaseStudyReader
{
  readonly #sites: Readonly<Record<Locale, SiteSource>>;

  constructor(content: ContentByLocale = { en, ne }) {
    this.#sites = {
      en: siteSourceSchema.parse(content.en),
      ne: siteSourceSchema.parse(content.ne),
    };
  }

  getHomePage(locale: Locale): HomePage {
    const { home } = this.#sites[locale];
    const projects = this.#summaries(locale).filter((project) => !isPersonalProject(project));
    return {
      ...home,
      sections: home.sections.map((section) =>
        section.kind === "highlights"
          ? { ...section, content: { ...section.content, projects } }
          : section,
      ),
    };
  }

  getPage(locale: Locale, name: PageName): SitePage {
    const page = this.#sites[locale].pages[name];
    const projects = this.#summaries(locale);
    return {
      ...page,
      name,
      sections: page.sections.map((section) => {
        if (section.kind === "work") {
          return { ...section, content: { ...section.content, projects } };
        }
        if (section.kind === "skills") {
          const skills = section.content.groups.flatMap((group) => group.items);
          const uses = mapSkillUses(skills, listJobs(this.#sites[locale]), projects);
          return { ...section, content: { ...section.content, uses } };
        }
        return section;
      }),
    };
  }

  getDemo(locale: Locale, slug: string): Demo | undefined {
    return this.#sites[locale].pages.lab.sections
      .flatMap((section) => (section.kind === "lab" ? section.content.demos : []))
      .find((demo) => demo.slug === slug);
  }

  getGame(locale: Locale, slug: string): Game | undefined {
    return this.#sites[locale].pages.games.sections
      .flatMap((section) => (section.kind === "games" ? section.content.games : []))
      .find((game) => game.slug === slug);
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

  listPagePaths(): readonly string[] {
    return pagePaths;
  }

  #caseStudies(locale: Locale): readonly CaseStudyProject[] {
    return listProjects(this.#sites[locale]).filter(isCaseStudy);
  }

  #summaries(locale: Locale): readonly ProjectSummary[] {
    return listProjects(this.#sites[locale]).map(summarize);
  }
}
