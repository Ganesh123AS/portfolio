import { pageNames } from "@/core/content/pages";

export const navItems = [
  { name: "home", to: "/" },
  ...pageNames.map((name) => ({ name, to: `/${name}` }) as const),
] as const;

export type NavName = (typeof navItems)[number]["name"];
