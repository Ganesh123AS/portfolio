import { defaultLocale, localizePath } from "../locale";

export const pageNames = ["work", "lab", "experience", "skills", "contact"] as const;
export type PageName = (typeof pageNames)[number];

export function pageNameFromPathname(pathname: string): PageName | undefined {
  const [, first, ...rest] = localizePath(pathname, defaultLocale).split("/");
  if (rest.some((part) => part !== "")) return undefined;
  return pageNames.find((name) => name === first);
}
