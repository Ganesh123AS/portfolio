import type { CaseStudyReader, HomePageReader } from "@/core/content/content-repository";
import { LocalContentRepository } from "@/infrastructure/content/local-content-repository";

const repository = new LocalContentRepository();

export const homePageReader: HomePageReader = repository;
export const caseStudyReader: CaseStudyReader = repository;
