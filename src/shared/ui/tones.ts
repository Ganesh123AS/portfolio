export type Tone = "marigold" | "rose" | "sky" | "jade";

export const toneClasses: Readonly<Record<Tone, string>> = {
  marigold: "bg-marigold",
  rose: "bg-rose",
  sky: "bg-sky",
  jade: "bg-jade",
};
