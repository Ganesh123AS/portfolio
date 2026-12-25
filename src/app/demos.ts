import { createDemoFactory } from "@/factories/demo-factory";

export const createDemo = createDemoFactory({
  "kyc-form": async () => (await import("./kyc-form-demo")).KycFormDemo,
});
