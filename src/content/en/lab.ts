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
      search: {
        title: "KYC Form Builder in React | Ganesh Bhatt",
        description:
          "Try a dynamic KYC form in React, built from JSON. Client data fills the form without overwriting what you typed. A working demo by Ganesh Bhatt.",
      },
    },
    {
      slug: "maker-checker",
      name: "Maker and checker approval",
      proves: "Nobody can approve their own change, and every step is recorded.",
      search: {
        title: "Maker-Checker Approval Workflow in React | Ganesh Bhatt",
        description:
          "Try a maker-checker approval workflow built in React and TypeScript: propose, approve or reject a change, with an audit trail. A demo by Ganesh Bhatt.",
      },
    },
    {
      slug: "live-transactions",
      name: "Live transactions",
      proves: "A table that stays correct when the connection drops.",
      search: {
        title: "Live Transactions Table in React | Ganesh Bhatt",
        description:
          "A React table of live transactions that stays correct when the connection drops, with search, filters and CSV download. A working demo by Ganesh Bhatt.",
      },
    },
    {
      slug: "nepali-dates",
      name: "Nepali date tools",
      proves: "Two calendars in one picker, in English and Nepali.",
      search: {
        title: "Nepali Date Picker and Converter in React | Ganesh Bhatt",
        description:
          "Pick a Nepali date and convert between Bikram Sambat (BS) and Gregorian (AD) dates, in English and Nepali. A React demo by Ganesh Bhatt.",
      },
    },
    {
      slug: "serializer",
      name: "Serializer playground",
      proves: "What JSON loses, and what comes back.",
      search: {
        title: "JSON Serializer for Map, Set and BigInt | Ganesh Bhatt",
        description:
          "See what JSON.stringify loses, such as undefined, NaN, Map, Set and BigInt, and how delite-stringify brings it back. A demo by Ganesh Bhatt.",
      },
    },
    {
      slug: "micro-frontend-shell",
      name: "Micro-frontend shell",
      proves: "One module can fail while the others keep working.",
      search: {
        title: "Micro-Frontend Shell Demo in React | Ganesh Bhatt",
        description:
          "Try a React micro-frontend shell where one module can fail while the others keep working. A frontend architecture demo by Ganesh Bhatt.",
      },
    },
  ],
};
