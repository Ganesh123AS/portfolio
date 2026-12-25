export const accountIds = ["savings", "current"] as const;
export type AccountId = (typeof accountIds)[number];

export type LineKind = "salary" | "rent" | "transfer" | "supplies";

export interface StatementLine {
  readonly kind: LineKind;
  readonly amount: number;
}

export interface Account {
  readonly number: string;
  readonly lines: readonly StatementLine[];
}

export const accounts: Readonly<Record<AccountId, Account>> = {
  savings: {
    number: "000-0000-1042",
    lines: [
      { kind: "salary", amount: 64000 },
      { kind: "rent", amount: -18500 },
    ],
  },
  current: {
    number: "000-0000-2077",
    lines: [
      { kind: "transfer", amount: 120000 },
      { kind: "supplies", amount: -34250 },
    ],
  },
};

export function balanceOf(id: AccountId): number {
  return accounts[id].lines.reduce((total, line) => total + line.amount, 0);
}
