import type { LabContent } from "@/core/content/types";

export const lab: LabContent = {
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
};
