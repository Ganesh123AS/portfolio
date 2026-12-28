import type { CaseStudyProject } from "@/core/content/types";

export const videoKyc: CaseStudyProject = {
  tier: "case-study",
  slug: "account-opening-video-kyc",
  name: "Kamana vKYC",
  summary:
    "Customers open an account from home: a dynamic form, document uploads, a video call with staff, then review and approval.",
  problem:
    "A bank must know who it is dealing with before it opens an account, even when the customer never visits a branch.",
  status: "private-work",
  role: "Mid-Level React Developer",
  organisation: "Ureka Systems",
  dates: "April 2025 to present",
  stack: ["React", "TypeScript", "Next.js", "Formik", "WebRTC", "Socket.io", "Firebase"],
  links: [],
  demo: "kyc-form",
  search: {
    title: "Kamana vKYC: Video KYC in React & WebRTC | Ganesh Bhatt",
    description:
      "Case study by Ganesh Bhatt: online account opening and video KYC with React, Next.js and WebRTC, from a dynamic form to staff review and approval.",
  },
  caseStudy: {
    problem: [
      "Opening an account means collecting a lot of information, checking papers, seeing the person's face, and having staff agree. Each step depends on the one before it.",
      "Existing customers add a twist. The bank already knows them, so typing a client code should fill in what is on record.",
    ],
    hardestPart: {
      title: "Filling a form without undoing someone's work",
      body: [
        "A lookup returns data after the person has started typing. If it simply overwrites the form, their corrections disappear, and so do the documents they have already uploaded.",
        "I integrated the client-code lookup so that API data maps into the existing fields, while uploaded document references and the user's own entries are kept when the mapping runs again.",
      ],
    },
    howItWorks: {
      body: [
        "The form is dynamic, documents are uploaded along the way, and the call runs over WebRTC. Staff then use review screens, and an application passes through several stages of approval.",
      ],
      diagram: {
        summary:
          "A simplified picture. The customer fills in the form and uploads documents, joins a video call, staff review the application, and it goes through several approvals.",
        rows: [
          {
            boxes: [
              { name: "Dynamic form", note: "Can start from a client code" },
              { name: "Document uploads" },
            ],
            leadsTo: "Submitted",
          },
          { boxes: [{ name: "Video KYC call", note: "WebRTC" }], leadsTo: "Call finished" },
          { boxes: [{ name: "Staff review screens" }], leadsTo: "Checked" },
          { boxes: [{ name: "Approval in several stages" }] },
        ],
      },
    },
    whatIDid: [
      "Built the account opening and video KYC interfaces: dynamic forms, document uploads, WebRTC calls, staff review screens and multi-stage approvals.",
      "Integrated client-code lookups with the KYC forms, keeping uploaded documents and user entries safe.",
    ],
  },
};
