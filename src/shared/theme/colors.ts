/**
 * Every colour on the site is defined here and nowhere else.
 *
 * `theme-css.ts` turns these into CSS variables, Tailwind reads the variables
 * (`styles/app.css`), and `useTheme().colors` hands the same values to code that
 * cannot use CSS, such as the three.js scenes.
 *
 * `tests/unit/colors.test.ts` checks the contrast of every text pair.
 */
export interface ThemeColors {
  /** Page background. */
  readonly paper: string;
  /** Cards, inputs and anything that sits on the page. */
  readonly surface: string;
  /** Main text. */
  readonly ink: string;
  /** Secondary text and input borders. */
  readonly inkSoft: string;
  /** Hairlines. Decoration only, never the sole edge of a control. */
  readonly line: string;
  /** Guilloche, links, focus, approved state. */
  readonly engrave: string;
  readonly onEngrave: string;
  /** One main action per view, and the rejected state. */
  readonly stamp: string;
  readonly onStamp: string;
  /** Pending state. */
  readonly hold: string;
}

export const themeNames = ["light", "dark"] as const;
export type ThemeName = (typeof themeNames)[number];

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
