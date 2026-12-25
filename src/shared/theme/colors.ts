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
  readonly noteInk: string;
  readonly notePaper: string;
  readonly marigold: string;
  readonly rose: string;
  readonly sky: string;
  readonly jade: string;
}

export const themeNames = ["light", "dark"] as const;
export type ThemeName = (typeof themeNames)[number];

export const defaultTheme: ThemeName = "dark";

const notes = {
  noteInk: "#0C1238",
  notePaper: "#FFFFFF",
  marigold: "#FFC145",
  rose: "#FF8494",
  sky: "#93B7FF",
  jade: "#62D9AA",
} as const;

export const themes: Readonly<Record<ThemeName, ThemeColors>> = {
  light: {
    paper: "#F2F4FC",
    surface: "#FFFFFF",
    ink: "#0C1238",
    inkSoft: "#4A5178",
    line: "#C3C9E3",
    engrave: "#2B3FBF",
    onEngrave: "#FFFFFF",
    stamp: "#BE123C",
    onStamp: "#FFFFFF",
    hold: "#7A5200",
    ...notes,
  },
  dark: {
    paper: "#0C1238",
    surface: "#161D4D",
    ink: "#F0F2FF",
    inkSoft: "#B0B8E0",
    line: "#343D7A",
    engrave: "#FFC145",
    onEngrave: "#0C1238",
    stamp: "#FF8494",
    onStamp: "#0C1238",
    hold: "#93B7FF",
    ...notes,
  },
};
