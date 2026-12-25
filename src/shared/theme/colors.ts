export interface ThemeColors {
  readonly paper: string;
  readonly surface: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly line: string;
  readonly engrave: string;
  readonly onEngrave: string;
  readonly stamp: string;
  readonly onStamp: string;
  readonly hold: string;
}

export const themeNames = ["light", "dark"] as const;
export type ThemeName = (typeof themeNames)[number];

export const defaultTheme: ThemeName = "dark";

export const themes: Readonly<Record<ThemeName, ThemeColors>> = {
  light: {
    paper: "#EDF2F0",
    surface: "#F9FBFA",
    ink: "#10211F",
    inkSoft: "#4A5F5B",
    line: "#BDCBC7",
    engrave: "#0B665D",
    onEngrave: "#FFFFFF",
    stamp: "#B8341F",
    onStamp: "#FFFFFF",
    hold: "#7A5A00",
  },
  dark: {
    paper: "#0B1615",
    surface: "#13221F",
    ink: "#E6EFEC",
    inkSoft: "#9DB3AE",
    line: "#2C413D",
    engrave: "#4FC3B2",
    onEngrave: "#0B1615",
    stamp: "#FF7A61",
    onStamp: "#0B1615",
    hold: "#E0B44C",
  },
};
