import type { ReactElement } from "react";

import { Guilloche } from "@/shared/guilloche";

export interface PageIntroProps {
  readonly seed: string;
  readonly heading: string;
  readonly intro: string;
}

export const PageIntro = ({ seed, heading, intro }: PageIntroProps): ReactElement => {
  return (
    <header
      key={seed}
      className="curtain inverse relative isolate overflow-hidden rounded-b-[2.5rem] md:rounded-b-[4rem]"
    >
      <Guilloche
        seed={seed}
        detail="large"
        isDrawn
        className="absolute -top-28 -right-52 -z-10 size-[30rem] text-paper opacity-20 md:-top-40 md:-right-10 md:size-[38rem]"
      />
      <div className="page py-14 md:py-20">
        <h1 className="hero-title enter">{heading}</h1>
        <p className="enter mt-6 max-w-[52ch] text-xl">{intro}</p>
      </div>
    </header>
  );
};
