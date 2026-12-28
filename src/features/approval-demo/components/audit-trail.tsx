import { Check, type LucideIcon, Send, Undo2, X } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { AuditEntry } from "@/core/approval/approval";

import { settingNames } from "../approval-session";

export interface AuditTrailProps {
  readonly entries: readonly AuditEntry[];
}

const icons: Readonly<Record<AuditEntry["event"], LucideIcon>> = {
  proposed: Send,
  approved: Check,
  rejected: X,
  withdrawn: Undo2,
};

export const AuditTrail = ({ entries }: AuditTrailProps): ReactElement => {
  const { t } = useTranslation("lab");

  return (
    <section aria-labelledby="audit-title">
      <h2 id="audit-title" className="text-2xl font-bold">
        {t("approval.audit")}
      </h2>
      {entries.length === 0 ? (
        <p className="mt-3 text-ink-soft">{t("approval.auditEmpty")}</p>
      ) : (
        <ol reversed className="mt-3 border-b">
          {entries.map((entry) => {
            const Icon = icons[entry.event];
            return (
              <li key={entry.id} className="border-t py-3">
                <p className="flex items-center gap-2 font-semibold">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-engrave" />
                  {t(`approval.events.${entry.event}`, { name: t(`approval.people.${entry.by}`) })}
                </p>
                {entry.reason !== undefined && <p className="mt-1 pl-6">“{entry.reason}”</p>}
                <ul className="mt-1 pl-6 text-ink-soft">
                  {settingNames.map((name) => {
                    const change = entry.changes.find((item) => item.field === name);
                    return (
                      change && (
                        <li key={name}>
                          {t("approval.changeLine", {
                            setting: t(`approval.settings.${name}`),
                            from: change.from,
                            to: change.to,
                          })}
                        </li>
                      )
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
