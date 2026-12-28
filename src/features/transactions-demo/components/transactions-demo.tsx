import { type ReactElement, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type SortColumn,
  type TableView,
  toCsv,
  type Transaction,
  viewTransactions,
} from "@/core/transactions/transactions";
import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";
import { downloadCsv } from "@/shared/download";
import { Button } from "@/shared/ui/button";

import { type ColumnName, columnNames, plainValue } from "../columns";
import { useTransactionFeed } from "../use-transaction-feed";
import { ConnectionBar } from "./connection-bar";
import { StatusChart } from "./status-chart";
import { TableControls } from "./table-controls";
import { TransactionsTable } from "./transactions-table";

const firstView: TableView = {
  column: "id",
  direction: "descending",
  status: "all",
  search: "",
};

export const TransactionsDemo = (): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const { feed, isPaused, drop, reconnect, togglePause } = useTransactionFeed();
  const [view, setView] = useState<TableView>(firstView);
  const [columns, setColumns] = useState<readonly ColumnName[]>(columnNames);

  const transactions = useMemo<readonly Transaction[]>(
    () =>
      [...feed.transactions.values()].map((transaction) => ({
        ...transaction,
        receiver: t("transactions.receiver", { letter: transaction.receiver }),
      })),
    [feed.transactions, t],
  );
  const rows = viewTransactions(transactions, view);

  const changeView = (change: Partial<TableView>): void => {
    setView((current) => ({ ...current, ...change }));
  };

  const sort = (column: SortColumn): void => {
    const isAscending = view.column === column && view.direction === "ascending";
    changeView({ column, direction: isAscending ? "descending" : "ascending" });
  };

  const exportRows = (): void => {
    const header = [
      ...columns.map((name) => t(`transactions.columns.${name}`)),
      ...(columns.includes("sent") ? [t("transactions.currency")] : []),
    ];
    const lines = rows.map((row) => [
      ...columns.map((name) =>
        name === "status" ? t(`transactions.statuses.${row.status}`) : plainValue(row, name),
      ),
      ...(columns.includes("sent") ? [row.currency] : []),
    ]);
    downloadCsv("himchuli-transfers", toCsv([header, ...lines]));
  };

  return (
    <>
      <p className="prose-width text-lg">{t("transactions.hint")}</p>
      <div className="mt-8 space-y-10">
        <ConnectionBar
          feed={feed}
          isPaused={isPaused}
          onDrop={drop}
          onReconnect={reconnect}
          onTogglePause={togglePause}
        />
        <StatusChart transactions={transactions} />
        <section aria-labelledby="transfers-title">
          <h2 id="transfers-title" className="text-2xl font-bold">
            {t("transactions.table.title")}
          </h2>
          <TableControls
            view={view}
            columns={columns}
            onView={changeView}
            onColumns={setColumns}
            onExport={exportRows}
          />
          {feed.connection === "connecting" ? (
            <p className="mt-6 min-h-[34rem] text-ink-soft">{t("transactions.table.loading")}</p>
          ) : (
            <>
              <p className="mt-4 text-ink-soft">
                {t("transactions.table.shown", {
                  shown: formatNumber(rows.length, locale),
                  total: formatNumber(transactions.length, locale),
                })}
              </p>
              {rows.length === 0 ? (
                <div className="mt-2 rounded-lg border bg-card p-6">
                  <p>{t("transactions.table.empty")}</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      changeView({ status: "all", search: "" });
                    }}
                  >
                    {t("transactions.actions.clear")}
                  </Button>
                </div>
              ) : (
                <TransactionsTable rows={rows} columns={columns} view={view} onSort={sort} />
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
};
