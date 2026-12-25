import type { HomeSource } from "@/core/content/types";

import { cvFile } from "../cv";
import { experience } from "./experience";
import { projects } from "./projects";

const repository = "https://github.com/Ganesh123AS/portfolio/blob/main";

export const homePage: HomeSource = {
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
      kind: "work",
      id: "work",
      content: {
        heading: "Selected work",
        intro:
          "Systems I have worked on for banks, remittance, stockbrokers and travel. Most of the code is private, so I describe the work instead of showing it.",
        projects,
      },
    },
    { kind: "experience", id: "experience", content: experience },
    {
      kind: "approach",
      id: "approach",
      content: {
        heading: "How I build",
        body: [
          "This site follows the rules I use at work. The core knows nothing about React or the network. Features depend on small contracts, and one folder decides what sits behind them.",
          "Every section on this page comes from a typed factory. If I add a kind of section and forget its component, the type check stops me.",
          "A test reads every import and fails when a layer reaches somewhere it should not.",
        ],
        sources: [
          { label: "Section factory", href: `${repository}/src/factories/section-factory.ts` },
          { label: "Architecture test", href: `${repository}/tests/architecture.test.ts` },
          {
            label: "All the colours, in one file",
            href: `${repository}/src/shared/theme/colors.ts`,
          },
        ],
      },
    },
    {
      kind: "skills",
      id: "skills",
      content: {
        heading: "What I work with",
        groups: [
          {
            name: "Core",
            items: [
              "React.js",
              "Next.js",
              "TypeScript",
              "JavaScript (ES6+)",
              "HTML5",
              "CSS3",
              "SCSS",
            ],
            proof: { label: "Core banking", to: "/work/core-banking-shell" },
          },
          {
            name: "Interface",
            items: [
              "Tailwind CSS",
              "Material UI",
              "Ant Design",
              "shadcn/ui",
              "Styled Components",
              "Figma to UI",
            ],
            proof: { label: "Legal Remit", to: "/work/legal-remit" },
          },
          {
            name: "State and data",
            items: [
              "TanStack Query",
              "Redux Toolkit",
              "Zustand",
              "Context API",
              "Axios",
              "REST APIs",
            ],
            proof: { label: "Core banking", to: "/work/core-banking-shell" },
          },
          {
            name: "Forms and workflows",
            items: [
              "Formik",
              "Yup",
              "Zod",
              "Dynamic forms",
              "API-to-form mapping",
              "Document uploads",
              "Multi-stage approvals",
              "Role-based access",
            ],
            proof: { label: "Kamana vKYC", to: "/work/account-opening-video-kyc" },
          },
          {
            name: "Real time",
            items: ["WebRTC", "Socket.io", "Firebase push notifications"],
            proof: { label: "Kamana vKYC", to: "/work/account-opening-video-kyc" },
          },
          {
            name: "Tooling",
            items: ["Git", "GitHub and GitLab", "Vite", "Webpack", "npm", "Postman", "CI/CD"],
          },
          {
            name: "Backend exposure",
            items: ["Node.js", "Express.js", "MongoDB", "MySQL", "JWT"],
          },
        ],
      },
    },
    {
      kind: "contact",
      id: "contact",
      content: {
        heading: "Send me a message",
        intro: "Tell me what you are building. Your message comes straight to my inbox.",
        email: "ganeshbhatt818@gmail.com",
        github: "https://github.com/Ganesh123AS",
        cv: cvFile,
      },
    },
  ],
};
