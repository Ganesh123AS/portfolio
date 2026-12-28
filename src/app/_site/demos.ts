import type { DemoId } from "@/core/lab/demos";
import { createLazyFactory } from "@/factories/lazy-factory";

export const createDemo = createLazyFactory<DemoId>({
  "kyc-form": async () => (await import("./kyc-form-demo")).KycFormDemo,
  "maker-checker": async () => (await import("@/features/approval-demo")).ApprovalDemo,
  "live-transactions": async () => (await import("@/features/transactions-demo")).TransactionsDemo,
  "nepali-dates": async () => (await import("@/features/dates-demo")).DatesDemo,
  serializer: async () => (await import("@/features/serializer-demo")).SerializerDemo,
  "micro-frontend-shell": async () =>
    (await import("@/features/micro-frontend-demo")).MicroFrontendDemo,
});
