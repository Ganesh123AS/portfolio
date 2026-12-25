import { pageNames } from "../core/content/pages";
import { projects } from "./en/projects";

const pages = [
  ...pageNames.map((name) => `/${name}`),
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
