import { type ReactElement, useReducer, useState } from "react";
import { useTranslation } from "react-i18next";

import { firstSession, updateSession } from "../approval-session";
import { useShortcuts } from "../use-shortcuts";
import { AuditTrail } from "./audit-trail";
import { ChangeTable } from "./change-table";
import { DecisionBar } from "./decision-bar";
import { PersonSwitch } from "./person-switch";
import { ShortcutList } from "./shortcut-list";

export const ApprovalDemo = (): ReactElement => {
  const { t } = useTranslation("lab");
  const [session, dispatch] = useReducer(updateSession, firstSession);
  const [hasShortcuts, setHasShortcuts] = useState<boolean>(true);
  useShortcuts(hasShortcuts, dispatch);

  return (
    <>
      <p className="prose-width text-lg">{t("approval.hint")}</p>
      <div className="mt-8 grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="settings-title"
          className="min-w-0 rounded-lg border bg-card p-4 md:p-6"
        >
          <PersonSwitch
            person={session.person}
            onSwitch={(person) => {
              dispatch({ kind: "switch", person });
            }}
          />
          <h2 id="settings-title" className="mt-6 text-2xl font-bold">
            {t("approval.title")}
          </h2>
          <ChangeTable
            approval={session.approval}
            draft={session.draft}
            onEdit={(field, value) => {
              dispatch({ kind: "edit", field, value });
            }}
          />
          <DecisionBar session={session} onAction={dispatch} />
        </section>
        <div className="space-y-10">
          <AuditTrail entries={session.approval.audit} />
          <ShortcutList isOn={hasShortcuts} onToggle={setHasShortcuts} />
        </div>
      </div>
    </>
  );
};
