import { cn } from "cn";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import {
  receivedAmount,
  type SortColumn,
  type TableView,
  type Transaction,
} from "@/core/transactions/transactions";
import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

import { type ColumnName, isNumeric, sortColumnOf } from "../columns";
import { StatusLabel } from "./status-label";

export interface TransactionsTableProps {
  readonly rows: readonly Transaction[];
  readonly columns: readonly ColumnName[];
  readonly view: TableView;
  readonly onSort: (column: SortColumn) => void;
}

const sortIcons = { ascending: ArrowUp, descending: ArrowDown, none: ChevronsUpDown } as const;

export const TransactionsTable = ({
  rows,
  columns,
  view,
  onSort,
}: TransactionsTableProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();

  const renderCell = (transaction: Transaction, name: ColumnName): ReactElement | string => {
    switch (name) {
      case "status":
        return (
          <span
            key={transaction.status}
            className="motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
          >
            <StatusLabel status={transaction.status} />
          </span>
        );
      case "sent":
        return `${transaction.currency} ${formatNumber(transaction.sent, locale)}`;
      case "received":
        return formatNumber(receivedAmount(transaction), locale);
      case "rate":
        return formatNumber(transaction.rate, locale);
      case "id":
      case "receiver":
        return transaction[name];
    }
  };

  return (
    <div className="mt-2 rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-[34rem]">
      <Table aria-labelledby="transfers-title">
        <TableHeader className="sticky top-0 z-1 bg-card shadow-[0_1px_0_var(--line)]">
          <TableRow>
            {columns.map((name) => {
              const column = sortColumnOf(name);
              const isSorted = column !== undefined && view.column === column;
              const direction = isSorted ? view.direction : "none";
              const Icon = sortIcons[direction];
              return (
                <TableHead
                  key={name}
                  aria-sort={column === undefined ? undefined : direction}
                  className={cn("h-12 px-4", isNumeric(name) && "text-right")}
                >
                  {column === undefined ? (
                    t(`transactions.columns.${name}`)
                  ) : (
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:text-engrave"
                      onClick={() => {
                        onSort(column);
                      }}
                    >
                      {t(`transactions.columns.${name}`)}
                      <Icon
                        aria-hidden="true"
                        className={cn("size-4", !isSorted && "text-ink-soft")}
                      />
                    </button>
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((transaction) => (
            <TableRow key={transaction.id}>
              {columns.map((name) => (
                <TableCell
                  key={name}
                  className={cn(
                    "px-4 py-2.5",
                    isNumeric(name) && "text-right",
                    (isNumeric(name) || name === "id") && "font-mono",
                  )}
                >
                  {renderCell(transaction, name)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
