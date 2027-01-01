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
  readonly caution: string;
  readonly hold: string;
  readonly panel: string;
  readonly onPanel: string;
  readonly plate: string;
  readonly plateInk: string;
  readonly platePaper: string;
  readonly plateMid: string;
  readonly plateSoft: string;
  readonly coal: string;
}

export const themeNames = ["light", "dark"] as const;
export type ThemeName = (typeof themeNames)[number];

export const defaultTheme: ThemeName = "dark";

const blocks = {
  panel: "#2563EB",
  onPanel: "#FFFFFF",
  plate: "#EAEEF8",
  plateInk: "#15296B",
  platePaper: "#FFFFFF",
  plateMid: "#6F9BF5",
  plateSoft: "#B9C7E6",
  coal: "#0B0D14",
} as const;

export const themes: Readonly<Record<ThemeName, ThemeColors>> = {
  light: {
    paper: "#FAFCFF",
    surface: "#FFFFFF",
    ink: "#15296B",
    inkSoft: "#4A5B8C",
    line: "#DADFE9",
    engrave: "#2563EB",
    onEngrave: "#FFFFFF",
    stamp: "#B42318",
    onStamp: "#FFFFFF",
    caution: "#D99A00",
    hold: "#3F5688",
    ...blocks,
  },
  dark: {
    paper: "#0E1D4A",
    surface: "#162A63",
    ink: "#F3F7FF",
    inkSoft: "#AFC0EA",
    line: "#2E4687",
    engrave: "#9CC0FF",
    onEngrave: "#0E1D4A",
    stamp: "#FF8A80",
    onStamp: "#0E1D4A",
    caution: "#FFD23F",
    hold: "#B9C7E6",
    ...blocks,
  },
};

export interface NumberColor {
  readonly fill: string;
  readonly text: string;
}

export const numberColors = [
  { fill: "#BFDBFE", text: blocks.plateInk },
  { fill: "#5EEAD4", text: blocks.plateInk },
  { fill: "#A3E635", text: blocks.plateInk },
  { fill: "#FDBA74", text: blocks.plateInk },
  { fill: "#FB8FA6", text: blocks.plateInk },
  { fill: "#D8A4FF", text: blocks.plateInk },
  { fill: "#2563EB", text: blocks.onPanel },
  { fill: "#0F766E", text: blocks.onPanel },
  { fill: "#C2410C", text: blocks.onPanel },
  { fill: "#C81E6B", text: blocks.onPanel },
  { fill: "#6D28D9", text: blocks.onPanel },
  { fill: "#A11212", text: blocks.onPanel },
  { fill: "#3F6212", text: blocks.onPanel },
] as const satisfies readonly NumberColor[];

export const fieldColors = {
  sky: "#C3D3DE",
  skyTop: "#4F86BE",
  cloud: "#FFFFFF",
  roofing: "#77777A",
  grass: "#7C9463",
  leaf: "#6F9A55",
  pine: "#4C7A5B",
  bark: "#8A6A4E",
  brick: "#B98468",
  timber: "#7A5B43",
  crate: "#B58E60",
  roof: "#9A5A48",
  floor: "#A98C6B",
  skin: "#D9A680",
  gunDark: "#2C3038",
  gunGrey: "#5C6470",
  gunGreen: "#64734A",
  asphalt: "#565B66",
  pavement: "#B4AFA4",
  marks: "#EDE7D6",
  post: "#3A4049",
  tyre: "#1D2026",
  glass: "#1B2833",
  pane: "#7E97A8",
  chrome: "#C5CBD4",
  lampLight: "#FFE7A6",
  tailLight: "#C22A22",
  trim: "#DDD6C7",
  sand: "#DDBE86",
  water: "#3F86B5",
  cactus: "#4F8A4B",
  rock: "#A98B69",
  desertWall: "#CDB38A",
  stone: "#8C867C",
} as const;

export const housePaints = [
  "#A8644B",
  "#D5C9AF",
  "#BE9A65",
  "#98A18F",
  "#8795A1",
  "#AF8577",
] as const;
export const roofPaints = ["#9A5A48", "#5E6672", "#7C4B3C", "#6F6358"] as const;
export const vehiclePaints = [
  "#B3261E",
  "#E4E7EC",
  "#2F5F94",
  "#D09A2C",
  "#3E6E52",
  "#343A45",
] as const;
