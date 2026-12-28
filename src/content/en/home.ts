import type { HomeSource } from "@/core/content/types";

import { cvFile } from "@/core/profile";

export const home: HomeSource = {
  title: "Ganesh Bhatt | React & Next.js Frontend Developer, Nepal",
  description:
    "I am Ganesh Bhatt, a frontend software developer in Kathmandu, Nepal. I build banking, KYC and remittance software with React, Next.js and TypeScript.",
  sections: [
    {
      kind: "hero",
      id: "top",
      content: {
        headline: "Ganesh Bhatt",
        role: "Frontend Developer (React.js, Next.js, TypeScript)",
        profile:
          "I'm a frontend developer with about 4 years of React and Next.js work, mostly on financial products: banking, remittance and broker-office software. Most of what I build is form-heavy, such as account opening, KYC, video verification and approval screens. I currently work on the micro-frontend shell and banking modules at Ureka Systems. Before that I led the frontend at Legal Remit.",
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
