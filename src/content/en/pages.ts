import type { SiteSource } from "@/core/content/types";

import { cvFile, email, github } from "@/core/profile";
import { experience } from "./experience";
import { games } from "./games";
import { lab } from "./lab";
import { projects } from "./projects";

const repository = "https://github.com/Ganesh123AS/portfolio/blob/main";

export const pages: SiteSource["pages"] = {
  work: {
    heading: "Work",
    search: {
      title: "React & Next.js Projects by Ganesh Bhatt",
      description:
        "Frontend projects by Ganesh Bhatt: core banking, video KYC, remittance and stockbroker software, built with React, Next.js and TypeScript in Kathmandu, Nepal.",
    },
    intro:
      "Systems I have worked on for banks, remittance, stockbrokers and travel. Most of the code is private, so I describe the work instead of showing it.",
    sections: [
      { kind: "work", id: "projects", content: { heading: "Systems I have worked on", projects } },
    ],
  },
  lab: {
    heading: "Lab",
    search: {
      title: "React Demos: KYC, Approvals, Nepali Dates | Ganesh Bhatt",
      description:
        "Working React and TypeScript demos by Ganesh Bhatt: a KYC form builder, maker-checker approval, live transactions, Nepali dates and a micro-frontend shell.",
    },
    intro:
      "Most of my work is private, so I rebuilt parts of it as small demos. You can use each one here.",
    sections: [{ kind: "lab", id: "demos", content: lab }],
  },
  games: {
    heading: "Games",
    search: {
      title: "Browser Games in React & Three.js | Ganesh Bhatt",
      description:
        "Play seven free browser games by Ganesh Bhatt: a 3D flight, a 3D battle royale, tic-tac-toe, memory, number merge, snake and brick breaker, built in React.",
    },
    intro:
      "Seven small games I built in React, from tic-tac-toe to a 3D flight and a 3D battle in Three.js. Choose one and press Play.",
    sections: [{ kind: "games", id: "list", content: games }],
  },
  experience: {
    heading: "Experience",
    search: {
      title: "Ganesh Bhatt's Experience | React Developer in Kathmandu",
      description:
        "About 4 years as a React frontend developer in Kathmandu, Nepal: Ganesh Bhatt's work at Ureka Systems, Legal Remit, dghub.io and Casper Innovations.",
    },
    intro:
      "About 4 years as a frontend developer in Kathmandu, mostly on banking, remittance and stockbroker software.",
    sections: [{ kind: "experience", id: "jobs", content: experience }],
  },
  skills: {
    heading: "Skills",
    search: {
      title: "React, Next.js & TypeScript Skills | Ganesh Bhatt",
      description:
        "The frontend tools Ganesh Bhatt works with: React.js, Next.js, TypeScript, JavaScript, Tailwind CSS, Redux Toolkit, TanStack Query, WebRTC and more.",
    },
    intro:
      "The tools I use, grouped by what I do with them. Most groups link to a project that shows them in use.",
    sections: [
      {
        kind: "skills",
        id: "tools",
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
              proof: { label: "KYC form demo", to: "/lab/kyc-form" },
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
        kind: "approach",
        id: "approach",
        content: {
          heading: "How I build",
          body: [
            "This site follows the rules I use at work. The core knows nothing about React or the network. Features depend on small contracts, and one folder decides what sits behind them.",
            "Every section on this site comes from a typed factory. If I add a kind of section and forget its component, the type check stops me.",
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
    ],
  },
  contact: {
    heading: "Contact",
    search: {
      title: "Contact Ganesh Bhatt | React Frontend Developer, Nepal",
      description:
        "Contact Ganesh Bhatt, a React and Next.js frontend developer in Kathmandu, Nepal, about a role or a project. Send a message, email me or download my CV.",
    },
    intro:
      "Do you have a role, a project or a question? You can write to me here, email me or download my CV.",
    sections: [
      {
        kind: "contact",
        id: "message",
        content: {
          heading: "Send me a message",
          intro: "Tell me what you are building. Your message comes straight to my inbox.",
          email,
          github,
          cv: cvFile,
        },
      },
    ],
  },
};
