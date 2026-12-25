import type { CaseStudyProject, Job, OpenSourceProject, ShortProject } from "@/core/content/types";

export const bankProject: CaseStudyProject = {
  tier: "case-study",
  slug: "sample-bank",
  name: "Sample bank",
  summary: "Screens for a sample bank.",
  problem: "Staff needed one place to work.",
  status: "private-work",
  role: "React Developer",
  organisation: "Sample company",
  dates: "2024 to 2025",
  stack: ["React", "TypeScript"],
  links: [],
  caseStudy: {
    problem: ["Every branch worked in its own way."],
    hardestPart: {
      title: "One form for every branch",
      body: ["I compared two ways."],
      options: [
        { name: "Copy the form", result: "Quick, but hard to keep in step.", isChosen: false },
        { name: "Share the form", result: "One place to change.", isChosen: true },
      ],
    },
    howItWorks: {
      body: ["The form reads its fields from a definition."],
      diagram: {
        summary: "The form asks the server.",
        rows: [
          { boxes: [{ name: "Form", note: "In the browser" }], leadsTo: "Asks" },
          { boxes: [{ name: "Server" }] },
        ],
      },
    },
    whatIDid: ["I built the form."],
    whatIWouldChange: ["I would write the tests first."],
  },
};

export const travelProject: ShortProject = {
  tier: "short",
  slug: "sample-travel",
  name: "Sample travel",
  summary: "A public travel site.",
  status: "live-site",
  role: "Frontend Developer",
  stack: [],
  links: [{ kind: "site", href: "https://travel.example.com/" }],
};

export const officeProject: ShortProject = {
  tier: "short",
  slug: "sample-office",
  name: "Sample office",
  summary: "An internal tool.",
  status: "private-work",
  role: "Frontend Developer",
  stack: ["React"],
  links: [],
};

export const libraryProject: OpenSourceProject = {
  tier: "open-source",
  slug: "sample-library",
  name: "sample-library",
  summary: "A small library.",
  problem: "The browser does not do this.",
  status: "public-code",
  role: "Author",
  stack: ["TypeScript"],
  links: [{ kind: "npm", href: "https://npm.example.com/sample-library" }],
  demo: "sample-demo",
};

export const currentJob: Job = {
  company: "Sample company",
  title: "React Developer",
  place: "Kathmandu",
  start: "2025-04",
  points: ["First point", "Second point", "Third point", "Fourth point", "Fifth point"],
  stack: ["React", "Zod"],
};
