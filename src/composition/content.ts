import type {
  CaseStudyReader,
  DemoReader,
  GameReader,
  HomePageReader,
  SitePageReader,
} from "@/core/content/content-repository";
import { LocalContentRepository } from "@/infrastructure/content/local-content-repository";

const repository = new LocalContentRepository();

export const homePageReader: HomePageReader = repository;
export const sitePageReader: SitePageReader = repository;
export const demoReader: DemoReader = repository;
export const gameReader: GameReader = repository;
export const caseStudyReader: CaseStudyReader = repository;
export const pagePaths: readonly string[] = repository.listPagePaths();
