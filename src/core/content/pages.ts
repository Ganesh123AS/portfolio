export const pageNames = ["work", "lab", "experience", "skills", "contact", "games"] as const;
export type PageName = (typeof pageNames)[number];

export function pageNameFromPathname(pathname: string): PageName | undefined {
  const [, first, ...rest] = pathname.split("/");
  if (rest.some((part) => part !== "")) return undefined;
  return pageNames.find((name) => name === first);
}
