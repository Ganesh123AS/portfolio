import type { z } from "zod";

import type {
  approachContentSchema,
  caseStudySchema,
  contactContentSchema,
  diagramSchema,
  educationSchema,
  experienceContentSchema,
  heroContentSchema,
  homePageSchema,
  jobSchema,
  labContentSchema,
  projectLinkSchema,
  projectSchema,
  projectStatusSchema,
  skillGroupSchema,
  skillsContentSchema,
  workContentSchema,
} from "./schemas";

export type Project = Readonly<z.infer<typeof projectSchema>>;
export type CaseStudyProject = Extract<Project, { tier: "case-study" }>;
export type OpenSourceProject = Extract<Project, { tier: "open-source" }>;
export type ShortProject = Extract<Project, { tier: "short" }>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type ProjectLink = z.infer<typeof projectLinkSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type Diagram = z.infer<typeof diagramSchema>;
export type Job = z.infer<typeof jobSchema>;
export type Education = z.infer<typeof educationSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;

export type HeroContent = z.infer<typeof heroContentSchema>;
export type WorkContent = z.infer<typeof workContentSchema>;
export type LabContent = z.infer<typeof labContentSchema>;
export type ExperienceContent = z.infer<typeof experienceContentSchema>;
export type ApproachContent = z.infer<typeof approachContentSchema>;
export type SkillsContent = z.infer<typeof skillsContentSchema>;
export type ContactContent = z.infer<typeof contactContentSchema>;
export type HomePage = z.infer<typeof homePageSchema>;

export interface SectionContentMap {
  readonly hero: HeroContent;
  readonly work: WorkContent;
  readonly lab: LabContent;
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

export type SectionConfig = {
  [K in SectionKind]: { readonly kind: K } & SectionProps<K>;
}[SectionKind];
