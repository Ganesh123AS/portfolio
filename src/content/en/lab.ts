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
  ],
};
