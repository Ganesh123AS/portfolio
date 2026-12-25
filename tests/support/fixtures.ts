import type { CaseStudyProject, Job, OpenSourceProject, ShortProject } from "@/core/content/types";
import {
  type FieldKind,
  type FieldOfKind,
  type FormDefinition,
  formDefinitionSchema,
  type FormField,
} from "@/core/kyc/form-definition";
import type { Transaction } from "@/core/transactions/transactions";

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

export const sampleForm: FormDefinition = formDefinitionSchema.parse({
  title: "Sample form",
  fields: [
    { kind: "text", name: "fullName", label: "Full name", required: true },
    { kind: "select", name: "work", label: "Work", options: ["Employed", "Student"] },
    {
      kind: "text",
      name: "employer",
      label: "Employer",
      required: true,
      showWhen: { field: "work", equals: "Employed" },
    },
    { kind: "nepali-date", name: "born", label: "Born" },
    { kind: "file", name: "photo", label: "Photo" },
    {
      kind: "group",
      name: "nominees",
      label: "Nominees",
      most: 2,
      fields: [{ kind: "text", name: "name", label: "Nominee name", required: true }],
    },
  ],
});

export function sampleField<K extends FieldKind>(kind: K): FieldOfKind<K> {
  const isKind = (field: FormField): field is FieldOfKind<K> => field.kind === kind;
  const field = sampleForm.fields.find(isKind);
  if (field === undefined) throw new Error(`No sample field of kind ${kind}`);
  return field;
}

export const transfers: readonly Transaction[] = [
  {
    id: "HDB-1001",
    receiver: "Receiver A",
    currency: "USD",
    sent: 100,
    rate: 133.6,
    status: "paid",
    minute: 0,
  },
  {
    id: "HDB-1002",
    receiver: "Receiver B",
    currency: "JPY",
    sent: 150000,
    rate: 0.89,
    status: "processing",
    minute: 1,
  },
  {
    id: "HDB-1003",
    receiver: "Receiver C",
    currency: "AUD",
    sent: 50,
    rate: 88.4,
    status: "paid",
    minute: 2,
  },
];
