import { cn } from "cn";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";

import { accountIds, accounts, balanceOf } from "../accounts";
import type { ModuleProps } from "../module-contract";

export const AccountsModule = ({ account, onChooseAccount }: ModuleProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2">{t("shell.chooseAccount")}</legend>
      {accountIds.map((id) => (
        <label
          key={id}
          className={cn(
            "block cursor-pointer rounded-md border p-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-engrave",
            id === account ? "border-engrave" : "hover:border-engrave",
          )}
        >
          <span className="flex items-center gap-2.5 font-semibold">
            <input
              type="radio"
              name="account"
              checked={id === account}
              className="size-4 accent-engrave"
              onChange={() => {
                onChooseAccount(id);
              }}
            />
            {t(`shell.accounts.${id}`)}
          </span>
          <span className="block pl-6.5 font-mono text-sm text-ink-soft">
            {accounts[id].number}
          </span>
          <span className="block pl-6.5 font-mono">
            {t("shell.amount", { amount: formatNumber(balanceOf(id), locale) })}
          </span>
        </label>
      ))}
    </fieldset>
  );
};
