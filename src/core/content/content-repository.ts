import type { Locale } from "../locale";
import type { CaseStudyProject, HomePage } from "./types";

export interface HomePageReader {
  getHomePage(locale: Locale): HomePage;
}

export interface CaseStudyReader {
  getCaseStudy(locale: Locale, slug: string): CaseStudyProject | undefined;
  listCaseStudySlugs(): readonly string[];
}
