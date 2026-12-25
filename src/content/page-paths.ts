import { pageNames } from "../core/content/pages";
import { demoIds } from "../core/lab/demos";
import { projects } from "./en/projects";

export const pagePaths: readonly string[] = [
  "/",
  ...pageNames.map((name) => `/${name}`),
  ...demoIds.map((id) => `/lab/${id}`),
  ...projects
    .filter((project) => project.tier === "case-study")
    .map((project) => `/work/${project.slug}`),
];
