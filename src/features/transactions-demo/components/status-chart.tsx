import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import {
  countByStatus,
  type Transaction,
  transactionStatuses,
} from "@/core/transactions/transactions";
import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";

import { StatusLabel } from "./status-label";

export interface StatusChartProps {
  readonly transactions: readonly Transaction[];
}

export const StatusChart = ({ transactions }: StatusChartProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const counts = countByStatus(transactions);
  const total = transactions.length;

  return (
    <section aria-labelledby="chart-title">
      <h2 id="chart-title" className="text-2xl font-bold">
        {t("transactions.chart.title")}
      </h2>
      <dl className="mt-4 space-y-3">
        {transactionStatuses.map((status) => (
          <div
            key={status}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[11rem_minmax(0,1fr)_7rem]"
          >
            <dt>
              <StatusLabel status={status} />
            </dt>
            <dd aria-hidden="true" className="h-3 max-sm:order-last max-sm:col-span-2">
              <div
                data-bar={status}
                className="h-full rounded-r-md bg-panel motion-safe:transition-[width] motion-safe:duration-500"
                style={{ width: `${total === 0 ? 0 : (counts[status] / total) * 100}%` }}
              />
            </dd>
            <dd className="text-right font-mono">
              {t("transactions.chart.value", {
                number: formatNumber(counts[status], locale),
                total: formatNumber(total, locale),
              })}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
