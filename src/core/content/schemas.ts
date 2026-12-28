import { z } from "zod";

import { gameIds, gameLevels } from "../games/games";
import { demoIds } from "../lab/demos";
import { pageNames } from "./pages";

const text = z.string().trim().min(1);
const webAddress = z.url({ protocol: /^https$/ });
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const paragraphs = z.array(text).min(1).readonly();

export const searchTextSchema = z
  .strictObject({ title: text.max(65), description: text.max(170) })
  .readonly();

const localPath = z.templateLiteral(["/", z.string()]);

export const projectStatusSchema = z.enum([
  "public-code",
  "in-development",
  "private-work",
  "live-site",
]);

export const projectLinkSchema = z
  .strictObject({ kind: z.enum(["source", "npm", "decisions", "site"]), href: webAddress })
  .readonly();

export const diagramSchema = z
  .strictObject({
    summary: text,
    rows: z
      .array(
        z
          .strictObject({
            boxes: z
              .array(z.strictObject({ name: text, note: text.optional() }).readonly())
              .min(1)
              .readonly(),
            leadsTo: text.optional(),
          })
          .readonly(),
      )
      .min(2)
      .readonly(),
  })
  .readonly();

export const decisionOptionSchema = z
  .strictObject({ name: text, result: text, isChosen: z.boolean() })
  .readonly();

export const caseStudySchema = z
  .strictObject({
    problem: paragraphs,
    hardestPart: z
      .strictObject({
        title: text,
        body: paragraphs,
        options: z.array(decisionOptionSchema).min(2).readonly().optional(),
      })
      .readonly()
      .optional(),
    howItWorks: z
      .strictObject({ body: paragraphs, diagram: diagramSchema.optional() })
      .readonly()
      .optional(),
    whatIDid: paragraphs.optional(),
    whatIWouldChange: paragraphs.optional(),
  })
  .readonly();

const projectBase = {
  slug,
  name: text,
  summary: text,
  status: projectStatusSchema,
  role: text,
  organisation: text.optional(),
  dates: text.optional(),
  stack: z.array(text).readonly(),
  links: z.array(projectLinkSchema).readonly(),

  demo: slug.optional(),
  search: searchTextSchema.optional(),
};

export const projectSchema = z.discriminatedUnion("tier", [
  z.strictObject({
    ...projectBase,
    tier: z.literal("case-study"),
    problem: text,
    caseStudy: caseStudySchema,
  }),
  z.strictObject({ ...projectBase, tier: z.literal("open-source"), problem: text }),
  z.strictObject({ ...projectBase, tier: z.literal("short") }),
]);

export const yearMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export const jobSchema = z
  .strictObject({
    company: text,
    title: text,
    place: text,
    start: yearMonthSchema,

    end: yearMonthSchema.optional(),

    points: paragraphs,
    stack: z.array(text).readonly(),
  })
  .readonly();

export const educationSchema = z
  .strictObject({ award: text, place: text, start: yearMonthSchema, end: yearMonthSchema })
  .readonly();

export const skillGroupSchema = z
  .strictObject({
    name: text,
    items: z.array(text).min(1).readonly(),

    proof: z.strictObject({ label: text, to: localPath }).readonly().optional(),
  })
  .readonly();

export const heroContentSchema = z
  .strictObject({ headline: text, role: text, profile: text, cv: localPath })
  .readonly();

export const workSourceSchema = z
  .strictObject({ heading: text, projects: z.array(projectSchema).min(1).readonly() })
  .readonly();

export const highlightsSourceSchema = z.strictObject({ heading: text, intro: text }).readonly();

export const demoSchema = z
  .strictObject({
    slug: z.enum(demoIds),
    name: text,
    proves: text.max(170),
    search: searchTextSchema.optional(),
  })
  .readonly();

export const labContentSchema = z
  .strictObject({
    heading: text,
    intro: text,
    demos: z
      .array(demoSchema)
      .refine(
        (demos) => new Set(demos.map((demo) => demo.slug)).size === demoIds.length,
        "Every demo needs a description",
      )
      .readonly(),
  })
  .readonly();

export const gameSchema = z
  .strictObject({
    slug: z.enum(gameIds),
    name: text,
    level: z.enum(gameLevels),
    summary: text.max(170),
    how: text,
    search: searchTextSchema.optional(),
  })
  .readonly();

export const gamesContentSchema = z
  .strictObject({
    heading: text,
    intro: text,
    games: z
      .array(gameSchema)
      .refine(
        (games) => new Set(games.map((game) => game.slug)).size === gameIds.length,
        "Every game needs a description",
      )
      .readonly(),
  })
  .readonly();

export const experienceContentSchema = z
  .strictObject({
    heading: text,
    jobs: z.array(jobSchema).min(1).readonly(),
    education: z.array(educationSchema).readonly(),
  })
  .readonly();

export const approachContentSchema = z
  .strictObject({
    heading: text,
    body: paragraphs,
    sources: z.array(z.strictObject({ label: text, href: webAddress }).readonly()).readonly(),
  })
  .readonly();

export const skillsContentSchema = z
  .strictObject({ heading: text, groups: z.array(skillGroupSchema).min(1).readonly() })
  .readonly();

export const contactContentSchema = z
  .strictObject({ heading: text, intro: text, email: z.email(), github: webAddress, cv: localPath })
  .readonly();

const id = slug;

const homeSectionSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("hero"), id, content: heroContentSchema }),
  z.strictObject({ kind: z.literal("highlights"), id, content: highlightsSourceSchema }),
]);

const pageSectionSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("work"), id, content: workSourceSchema }),
  z.strictObject({ kind: z.literal("lab"), id, content: labContentSchema }),
  z.strictObject({ kind: z.literal("games"), id, content: gamesContentSchema }),
  z.strictObject({ kind: z.literal("experience"), id, content: experienceContentSchema }),
  z.strictObject({ kind: z.literal("approach"), id, content: approachContentSchema }),
  z.strictObject({ kind: z.literal("skills"), id, content: skillsContentSchema }),
  z.strictObject({ kind: z.literal("contact"), id, content: contactContentSchema }),
]);

const description = text.max(170);

export const homeSourceSchema = z
  .strictObject({
    title: text,
    description,
    sections: z.array(homeSectionSchema).min(1).readonly(),
  })
  .readonly();

export const pageSourceSchema = z
  .strictObject({
    heading: text,
    intro: description,
    search: searchTextSchema.optional(),
    sections: z.array(pageSectionSchema).min(1).readonly(),
  })
  .readonly();

export const siteSourceSchema = z
  .strictObject({
    home: homeSourceSchema,
    pages: z.record(z.enum(pageNames), pageSourceSchema).readonly(),
  })
  .readonly();
