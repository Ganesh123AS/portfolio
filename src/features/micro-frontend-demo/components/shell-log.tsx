import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { LogEntry } from "../shell-state";

export interface ShellLogProps {
  readonly entries: readonly LogEntry[];
}

export const ShellLog = ({ entries }: ShellLogProps): ReactElement => {
  const { t } = useTranslation("lab");
  return (
    <section aria-labelledby="shell-log-title">
      <h2 id="shell-log-title" className="text-2xl font-bold">
        {t("shell.log")}
      </h2>
      <ol role="log" reversed aria-labelledby="shell-log-title" className="mt-3 border-b">
        {entries.map(({ id, module, event }) => (
          <li key={id} className="border-t py-2.5">
            {t(`shell.events.${event}`, { name: t(`shell.modules.${module}`) })}
          </li>
        ))}
      </ol>
    </section>
  );
};
