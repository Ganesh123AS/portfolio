import type { HomeSource } from "@/core/content/types";

import { cvFile } from "../cv";

export const home: HomeSource = {
  title: "Ganesh Bhatt, Frontend Developer in Kathmandu",
  description:
    "I build banking, KYC and remittance screens in React, Next.js and TypeScript. See my work and how I build it.",
  sections: [
    {
      kind: "hero",
      id: "top",
      content: {
        headline: "I build the screens banks run on.",
        role: "Ganesh Bhatt, Frontend Developer in Kathmandu",
        proof:
          "For about 4 years I have built KYC, remittance and core banking interfaces in React, Next.js and TypeScript.",
        cv: cvFile,
      },
    },
    {
      kind: "highlights",
      id: "highlights",
      content: {
        heading: "Highlights",
        intro: "Banking, remittance, travel and share market systems I have worked on.",
      },
    },
  ],
};
