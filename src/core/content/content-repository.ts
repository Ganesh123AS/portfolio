import type { Locale } from "../locale";
import type { PageName } from "./pages";
import type { CaseStudyProject, CaseStudySummary, Demo, Game, HomePage, SitePage } from "./types";

export interface HomePageReader {
  getHomePage(locale: Locale): HomePage;
}

export interface SitePageReader {
  getPage(locale: Locale, name: PageName): SitePage;
}

export interface DemoReader {
  getDemo(locale: Locale, slug: string): Demo | undefined;
}

export interface GameReader {
  getGame(locale: Locale, slug: string): Game | undefined;
}

export interface CaseStudyReader {
  getCaseStudy(locale: Locale, slug: string): CaseStudyProject | undefined;
  getNextCaseStudy(locale: Locale, slug: string): CaseStudySummary | undefined;
  listCaseStudySlugs(): readonly string[];
}
