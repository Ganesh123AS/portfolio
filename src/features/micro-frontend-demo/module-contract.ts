import type { AccountId } from "./accounts";

export const moduleNames = ["accounts", "statement", "requests"] as const;
export type ModuleName = (typeof moduleNames)[number];

export interface ModuleProps {
  readonly account: AccountId;
  readonly onChooseAccount: (account: AccountId) => void;
}
