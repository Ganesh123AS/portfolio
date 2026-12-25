import type { ReactElement } from "react";

import { Guilloche } from "@/shared/guilloche";

export interface PageIntroProps {
  readonly seed: string;
  readonly heading: string;
  readonly intro: string;
}

export function PageIntro({ seed, heading, intro }: PageIntroProps): ReactElement {
  return (
    <header className="relative isolate overflow-hidden border-b">
      <Guilloche
        key={seed}
        seed={seed}
        detail="large"
        isDrawn
        className="absolute -top-28 -right-52 -z-10 size-[30rem] opacity-40 md:-top-40 md:-right-10 md:size-[38rem]"
      />
      <div className="page py-12 md:py-16">
        <h1 className="hero-title">{heading}</h1>
        <p className="mt-5 max-w-[52ch] text-xl">{intro}</p>
      </div>
    </header>
  );
}
