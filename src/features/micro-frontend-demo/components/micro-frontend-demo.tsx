import { Info, Landmark, UserRound } from "lucide-react";
import { type ReactElement, useReducer } from "react";
import { useTranslation } from "react-i18next";

import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";

import { moduleNames } from "../module-contract";
import { firstShell, updateShell } from "../shell-state";
import { ModuleFrame } from "./module-frame";
import { ShellLog } from "./shell-log";

export const MicroFrontendDemo = (): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const [shell, dispatch] = useReducer(updateShell, firstShell);
  const running = moduleNames.filter((name) => shell.modules[name].status === "running").length;

  return (
    <>
      <p className="prose-width text-lg">{t("shell.hint")}</p>
      <p className="prose-width mt-4 flex gap-2.5 text-ink-soft">
        <Info aria-hidden="true" className="mt-1 size-5 shrink-0" />
        {t("shell.honest")}
      </p>
      <section aria-labelledby="shell-title" className="mt-8 rounded-lg border">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b px-4 py-3 md:px-6">
          <h2 id="shell-title" className="flex items-center gap-2.5 text-2xl font-bold">
            <Landmark aria-hidden="true" className="size-6 shrink-0 text-engrave" />
            {t("shell.bank")}
          </h2>
          <p className="flex items-center gap-2 text-ink-soft">
            <UserRound aria-hidden="true" className="size-4 shrink-0" />
            {t("shell.person")}
          </p>
          <p className="font-semibold">
            {t("shell.running", {
              number: formatNumber(running, locale),
              total: formatNumber(moduleNames.length, locale),
            })}
          </p>
        </div>
        <div className="grid gap-4 p-3 md:p-6 lg:grid-cols-3">
          {moduleNames.map((name) => (
            <ModuleFrame
              key={name}
              name={name}
              state={shell.modules[name]}
              account={shell.account}
              onAction={dispatch}
            />
          ))}
        </div>
      </section>
      <div className="prose-width mt-10">
        <ShellLog entries={shell.log} />
      </div>
    </>
  );
};
