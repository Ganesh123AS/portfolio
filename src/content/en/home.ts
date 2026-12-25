import type { HomeSource } from "@/core/content/types";

import { experience } from "./experience";
import { projects } from "./projects";

const repository = "https://github.com/Ganesh123AS/portfolio/blob/main";

export const homePage: HomeSource = {
  title: "Ganesh Bhatt, Frontend Developer in Kathmandu",
  description:
    "I build banking, KYC and remittance screens in React, Next.js and TypeScript. See my work and try the demos.",
  sections: [
    {
      kind: "hero",
      id: "top",
      content: {
        headline: "I build the screens banks run on.",
        role: "Ganesh Bhatt, Frontend Developer in Kathmandu",
        proof:
          "For 3.5 years I have built KYC, remittance and core banking interfaces in React, Next.js and TypeScript.",
      },
    },
    {
      kind: "work",
      id: "work",
      content: {
        heading: "Selected work",
        intro:
          "Most of my work belongs to banks and payment companies, so the code stays private. OrderMesh and the two libraries are open for you to read.",
        projects,
      },
    },
    {
      kind: "lab",
      id: "lab",
      content: {
        heading: "Try it yourself",
        intro:
          "Small working versions of problems I solve at work. They run in your browser with made-up data and a made-up bank, Himchuli Demo Bank.",
        demos: [
          {
            slug: "kyc-form",
            name: "KYC form builder",
            proves: "Client data fills a form without overwriting what you typed.",
          },
          {
            slug: "maker-checker",
            name: "Maker and checker approval",
            proves: "Nobody can approve their own change, and every step is recorded.",
          },
          {
            slug: "live-transactions",
            name: "Live transactions",
            proves: "A table that stays correct when the connection drops.",
          },
          {
            slug: "nepali-dates",
            name: "Nepali date tools",
            proves: "Two calendars in one picker, in English and Nepali.",
          },
          {
            slug: "serializer",
            name: "Serializer playground",
            proves: "What JSON loses, and what comes back.",
          },
          {
            slug: "micro-frontend-shell",
            name: "Micro-frontend shell",
            proves: "One module can fail while the others keep working.",
          },
        ],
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
          "Pages, demos and form fields come from typed factories. If I add a kind of section and forget its component, the build stops.",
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
            proof: { label: "OrderMesh", to: "/work/ordermesh" },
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
            proof: { label: "Live transactions demo", to: "/lab/live-transactions" },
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
            proof: { label: "KYC form demo", to: "/lab/kyc-form" },
          },
          {
            name: "Real time",
            items: ["WebRTC", "Socket.io", "Firebase push notifications"],
            proof: { label: "Video KYC", to: "/work/account-opening-video-kyc" },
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
      },
    },
  ],
};
