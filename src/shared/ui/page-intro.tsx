import type { ReactElement } from "react";

import { cn } from "cn";

import { Guilloche } from "@/shared/guilloche";

import { type Tone, toneClasses } from "./tones";

const tones = new Map<string, Tone>([
  ["work", "marigold"],
  ["lab", "jade"],
  ["experience", "sky"],
  ["skills", "rose"],
]);

export interface PageIntroProps {
  readonly seed: string;
  readonly heading: string;
  readonly intro: string;
}

export function PageIntro({ seed, heading, intro }: PageIntroProps): ReactElement {
  return (
    <header
      className={cn(
        "note relative isolate overflow-hidden",
        toneClasses[tones.get(seed) ?? "marigold"],
      )}
    >
      <Guilloche
        key={seed}
        seed={seed}
        detail="large"
        isDrawn
        className="absolute -top-28 -right-52 -z-10 size-[30rem] opacity-30 md:-top-40 md:-right-10 md:size-[38rem]"
      />
      <div className="page py-12 md:py-16">
        <h1 className="hero-title">{heading}</h1>
        <p className="mt-5 max-w-[52ch] text-xl">{intro}</p>
      </div>
    </header>
  );
}
