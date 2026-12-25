import { pageNames } from "../core/content/pages";
import { demoIds } from "../core/lab/demos";
import { projects } from "./en/projects";

const pages = [
  ...pageNames.map((name) => `/${name}`),
  ...demoIds.map((id) => `/lab/${id}`),
  ...projects
    .filter((project) => project.tier === "case-study")
    .map((project) => `/work/${project.slug}`),
];

export interface PagePath {
  readonly en: string;
  readonly ne: string;
}

export const pagePaths: readonly PagePath[] = [
  { en: "/", ne: "/ne" },
  ...pages.map((path) => ({ en: path, ne: `/ne${path}` })),
];
