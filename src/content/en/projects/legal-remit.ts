import type { CaseStudyProject } from "@/core/content/types";

export const legalRemit: CaseStudyProject = {
  tier: "case-study",
  slug: "legal-remit",
  name: "Legal Remit",
  summary:
    "A production remittance platform: customer verification, multi-currency transactions, live status and dashboards.",
  problem:
    "Someone sending money abroad needs to prove who they are, see the amount in both currencies and know where the money is.",
  status: "live-site",
  role: "Led frontend delivery",
  organisation: "Legal Remit",
  dates: "May 2024 to April 2025",
  stack: ["React", "Material UI", "Formik", "Yup", "Socket.io", "Firebase", "ApexCharts"],
  links: [{ kind: "site", href: "https://legalremit.com/" }],
  demo: "live-transactions",
  search: {
    title: "Legal Remit: Remittance Platform in React | Ganesh Bhatt",
    description:
      "Case study: Ganesh Bhatt led the React frontend of Legal Remit, a remittance platform with customer verification, multi-currency transfers and live status.",
  },
  caseStudy: {
    problem: [
      "A remittance platform has two sides. Customers verify themselves, send money and wait for news. Staff watch the same transactions from an admin area.",
      "Both sides need the same facts at the same moment, and a mistake in a form is a mistake with money.",
    ],
    howItWorks: {
      body: [
        "Verification and multi-currency transaction forms use Formik, with Yup for validation.",
        "Transaction status arrives through Socket.io while the page is open, and through Firebase push notifications when it is not.",
        "Dashboards built with ApexCharts can be filtered and exported to CSV and PDF.",
      ],
      diagram: {
        summary:
          "A simplified picture. Customer and admin screens share components and themes. Both receive status changes live, and customers also get push notifications.",
        rows: [
          {
            boxes: [
              { name: "Customer screens", note: "Verify, send, track" },
              { name: "Admin screens", note: "Dashboards and exports" },
            ],
            leadsTo: "Built from",
          },
          {
            boxes: [{ name: "Shared components", note: "Material UI with custom themes" }],
            leadsTo: "Kept current by",
          },
          {
            boxes: [
              { name: "Socket.io", note: "While the page is open" },
              { name: "Firebase push", note: "When it is closed" },
            ],
          },
        ],
      },
    },
    whatIDid: [
      "Led frontend delivery, from technical research and task breakdown to deployment.",
      "Built the customer verification and multi-currency transaction forms.",
      "Created reusable Material UI components and custom themes for the customer and admin sides.",
      "Integrated live updates and push notifications, built the dashboards, and supported the CI/CD setup.",
    ],
  },
};
