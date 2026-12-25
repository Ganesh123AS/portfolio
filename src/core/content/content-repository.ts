import type { Locale } from "../locale";
import type { CaseStudyProject, CaseStudySummary, HomePage } from "./types";

export interface HomePageReader {
  getHomePage(locale: Locale): HomePage;
}

export interface CaseStudyReader {
  getCaseStudy(locale: Locale, slug: string): CaseStudyProject | undefined;
  getNextCaseStudy(locale: Locale, slug: string): CaseStudySummary | undefined;
  listCaseStudySlugs(): readonly string[];
}
