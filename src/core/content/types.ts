import type { z } from "zod";

import type { PageName } from "./pages";
import type {
  approachContentSchema,
  caseStudySchema,
  contactContentSchema,
  demoSchema,
  diagramSchema,
  educationSchema,
  experienceContentSchema,
  gameSchema,
  gamesContentSchema,
  heroContentSchema,
  highlightsSourceSchema,
  homeSourceSchema,
  jobSchema,
  labContentSchema,
  pageSourceSchema,
  projectLinkSchema,
  projectSchema,
  projectStatusSchema,
  searchTextSchema,
  siteSourceSchema,
  skillGroupSchema,
  skillsContentSchema,
  workSourceSchema,
} from "./schemas";

export type SearchText = z.infer<typeof searchTextSchema>;
export type Project = Readonly<z.infer<typeof projectSchema>>;
export type CaseStudyProject = Extract<Project, { tier: "case-study" }>;
export type OpenSourceProject = Extract<Project, { tier: "open-source" }>;
export type ShortProject = Extract<Project, { tier: "short" }>;
export type CaseStudySummary = Omit<CaseStudyProject, "caseStudy">;
export type ProjectSummary = CaseStudySummary | OpenSourceProject | ShortProject;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type ProjectLink = z.infer<typeof projectLinkSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type Diagram = z.infer<typeof diagramSchema>;
export type Job = z.infer<typeof jobSchema>;
export type Education = z.infer<typeof educationSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;

export type HeroContent = z.infer<typeof heroContentSchema>;
export type LabContent = z.infer<typeof labContentSchema>;
export type GamesContent = z.infer<typeof gamesContentSchema>;
export type Game = z.infer<typeof gameSchema>;
export type Demo = z.infer<typeof demoSchema>;
export type ExperienceContent = z.infer<typeof experienceContentSchema>;
export type ApproachContent = z.infer<typeof approachContentSchema>;
export type SkillsSource = z.infer<typeof skillsContentSchema>;
export type ContactContent = z.infer<typeof contactContentSchema>;
export type HighlightsSource = z.infer<typeof highlightsSourceSchema>;
export type HomeSource = z.infer<typeof homeSourceSchema>;
export type PageSource = z.infer<typeof pageSourceSchema>;
export type SiteSource = z.infer<typeof siteSourceSchema>;
export type HomeSectionKind = HomeSource["sections"][number]["kind"];
export type PageSectionKind = PageSource["sections"][number]["kind"];
export type WorkSource = z.infer<typeof workSourceSchema>;

export interface WorkContent extends Omit<WorkSource, "projects"> {
  readonly projects: readonly ProjectSummary[];
}

export interface SkillUse {
  readonly kind: "job" | "project";
  readonly name: string;
  readonly to: `/${string}`;
}

export type SkillUses = Readonly<Record<string, readonly SkillUse[]>>;

export interface SkillsContent extends SkillsSource {
  readonly uses: SkillUses;
}

export interface HighlightsContent extends HighlightsSource {
  readonly projects: readonly ProjectSummary[];
}

export interface SectionContentMap {
  readonly hero: HeroContent;
  readonly highlights: HighlightsContent;
  readonly work: WorkContent;
  readonly lab: LabContent;
  readonly games: GamesContent;
  readonly experience: ExperienceContent;
  readonly approach: ApproachContent;
  readonly skills: SkillsContent;
  readonly contact: ContactContent;
}

export type SectionKind = keyof SectionContentMap;

export interface SectionProps<K extends SectionKind> {
  readonly id: string;
  readonly content: SectionContentMap[K];
}

export type SectionConfig<Kinds extends SectionKind = SectionKind> = {
  [K in Kinds]: { readonly kind: K } & SectionProps<K>;
}[Kinds];

export interface HomePage extends Omit<HomeSource, "sections"> {
  readonly sections: readonly SectionConfig<HomeSectionKind>[];
}

export interface SitePage extends Omit<PageSource, "sections"> {
  readonly name: PageName;
  readonly sections: readonly SectionConfig<PageSectionKind>[];
}
