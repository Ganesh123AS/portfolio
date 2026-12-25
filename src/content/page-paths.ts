import { homePage } from "./en/home";

const pages = homePage.sections.flatMap((section): string[] => {
  if (section.kind !== "work") return [];
  return section.content.projects
    .filter((project) => project.tier === "case-study")
    .map((project) => `/work/${project.slug}`);
});

export interface PagePath {
  readonly en: string;
  readonly ne: string;
}

export const pagePaths: readonly PagePath[] = [
  { en: "/", ne: "/ne" },
  ...pages.map((path) => ({ en: path, ne: `/ne${path}` })),
];
