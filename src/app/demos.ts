import { createDemoFactory } from "@/factories/demo-factory";

export const createDemo = createDemoFactory({
  "kyc-form": async () => (await import("./kyc-form-demo")).KycFormDemo,
  "maker-checker": async () => (await import("@/features/approval-demo")).ApprovalDemo,
  "live-transactions": async () => (await import("@/features/transactions-demo")).TransactionsDemo,
});
