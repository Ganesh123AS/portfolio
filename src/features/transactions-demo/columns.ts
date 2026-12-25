import {
  receivedAmount,
  type SortColumn,
  type Transaction,
} from "@/core/transactions/transactions";

export const columnNames = ["id", "status", "receiver", "sent", "rate", "received"] as const;
export type ColumnName = (typeof columnNames)[number];

export const alwaysShown: ColumnName = "id";

const sortableColumns: Readonly<Record<ColumnName, SortColumn | undefined>> = {
  id: "id",
  receiver: "receiver",
  sent: "sent",
  rate: undefined,
  received: "received",
  status: "status",
};

export function sortColumnOf(name: ColumnName): SortColumn | undefined {
  return sortableColumns[name];
}

export function isNumeric(name: ColumnName): boolean {
  return name === "sent" || name === "rate" || name === "received";
}

export function plainValue(
  transaction: Transaction,
  name: Exclude<ColumnName, "status">,
): string | number {
  return name === "received" ? receivedAmount(transaction) : transaction[name];
}
