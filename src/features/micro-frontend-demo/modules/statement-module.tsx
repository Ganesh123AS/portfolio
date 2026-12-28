import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";

import { accounts, balanceOf } from "../accounts";
import type { ModuleProps } from "../module-contract";

export const StatementModule = ({ account }: Pick<ModuleProps, "account">): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  return (
    <>
      <p className="font-semibold">{t(`shell.accounts.${account}`)}</p>
      <dl className="mt-3">
        {accounts[account].lines.map(({ kind, amount }) => (
          <div key={kind} className="flex justify-between gap-4 border-t py-2.5">
            <dt>{t(`shell.lines.${kind}`)}</dt>
            <dd className="font-mono">{formatNumber(amount, locale)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t-2 border-ink py-2.5 font-semibold">
          <dt>{t("shell.balance")}</dt>
          <dd className="font-mono">{formatNumber(balanceOf(account), locale)}</dd>
        </div>
      </dl>
    </>
  );
};
