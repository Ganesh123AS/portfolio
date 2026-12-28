import type { CaseStudyProject } from "@/core/content/types";

export const coreBanking: CaseStudyProject = {
  tier: "case-study",
  slug: "core-banking-shell",
  name: "Core banking system (CBS)",
  summary:
    "The main shell that loads separate banking modules, and the eService module inside a core banking system.",
  problem:
    "Bank staff move between many setup screens. The screens come from separate modules but must behave the same way.",
  status: "private-work",
  role: "Mid-Level React Developer",
  organisation: "Ureka Systems",
  dates: "April 2025 to present",
  stack: ["React", "TypeScript", "Micro-frontends", "React Query", "Context API"],
  links: [],
  demo: "micro-frontend-shell",
  search: {
    title: "Core Banking Micro-Frontends in React | Ganesh Bhatt",
    description:
      "How Ganesh Bhatt works on the React micro-frontend shell of a core banking system: shared actions, keyboard shortcuts and reusable record comparison.",
  },
  caseStudy: {
    problem: [
      "A core banking system has a large number of setup screens, split into modules. Staff should not notice the split: the same action should sit in the same place and answer to the same key everywhere.",
    ],
    hardestPart: {
      title: "One behaviour across many screens",
      body: [
        "If each screen decides for itself what Save or Approve does, small differences creep in and staff have to relearn each one.",
        "I implemented the actions and keyboard shortcuts as shared behaviour, so a banking setup screen uses them instead of writing its own.",
        "Setup changes also have to be compared before they are accepted. I built a reusable way to map the current values of a record against the proposed ones.",
      ],
    },
    howItWorks: {
      body: [
        "The shell loads the banking modules. React Query looks after data from the server, and Context API holds state that belongs to the interface.",
        "Screens are loaded only when they are opened, and tables take their columns from configuration.",
      ],
      diagram: {
        summary:
          "A simplified picture. The shell loads each banking module, and every module uses the same shared actions, forms and tables.",
        rows: [
          { boxes: [{ name: "Main shell" }], leadsTo: "Loads on demand" },
          {
            boxes: [{ name: "eService" }, { name: "Other banking modules" }],
            leadsTo: "Use the same parts",
          },
          {
            boxes: [
              { name: "Shared actions", note: "With keyboard shortcuts" },
              { name: "Record comparison", note: "Current and proposed" },
              { name: "Forms and tables", note: "Set up by configuration" },
            ],
          },
        ],
      },
    },
    whatIDid: [
      "Develop the main micro-frontend shell and integrate banking modules into it, alongside the eService module.",
      "Implemented shared action and shortcut behaviour, and reusable mapping of current and proposed values.",
      "Work with backend and QA on API contracts and validation, and help other developers with implementation and integration problems.",
    ],
  },
};
