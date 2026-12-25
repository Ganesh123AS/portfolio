import type { DemoId } from "@/core/lab/demos";

const folder = "https://github.com/Ganesh123AS/portfolio/tree/main/src/features";

export const demoSources: Readonly<Record<DemoId, string>> = {
  "kyc-form": `${folder}/kyc-demo`,
  "maker-checker": `${folder}/approval-demo`,
  "live-transactions": `${folder}/transactions-demo`,
  "nepali-dates": `${folder}/dates-demo`,
  serializer: `${folder}/serializer-demo`,
  "micro-frontend-shell": `${folder}/micro-frontend-demo`,
};
