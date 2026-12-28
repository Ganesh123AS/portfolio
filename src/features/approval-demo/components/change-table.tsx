import { cn } from "cn";
import { PencilLine } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { type ApprovalState, compareValues, type RecordValues } from "@/core/approval/approval";
import { Input } from "@/shared/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

import { type SettingName, settingNames } from "../approval-session";

export interface ChangeTableProps {
  readonly approval: ApprovalState;
  readonly draft: RecordValues;
  readonly onEdit: (field: SettingName, value: string) => void;
}

export const ChangeTable = ({ approval, draft, onEdit }: ChangeTableProps): ReactElement => {
  const { t } = useTranslation("lab");
  const { current, proposal } = approval;
  const changes = proposal?.changes ?? compareValues(current, draft);

  return (
    <Table className="mt-3 table-fixed" aria-labelledby="settings-title">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[40%] whitespace-normal">{t("approval.setting")}</TableHead>
          <TableHead className="w-[22%] whitespace-normal">{t("approval.current")}</TableHead>
          <TableHead className="whitespace-normal">{t("approval.proposed")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {settingNames.map((name) => {
          const change = changes.find((item) => item.field === name);
          const label = t(`approval.settings.${name}`);
          return (
            <TableRow key={name} data-changed={change !== undefined}>
              <TableHead
                scope="row"
                className="h-16 border-l-4 border-transparent font-normal whitespace-normal [[data-changed=true]>&]:border-hold"
              >
                {label}
                {change !== undefined && (
                  <span className="flex items-center gap-1.5 font-semibold text-hold">
                    <PencilLine aria-hidden="true" className="size-4 shrink-0" />
                    {t("approval.changed")}
                  </span>
                )}
              </TableHead>
              <TableCell className={cn("font-mono", change !== undefined && "text-ink-soft")}>
                {change === undefined ? current[name] : <del>{change.from}</del>}
              </TableCell>
              <TableCell className="font-mono">
                {proposal === undefined ? (
                  <Input
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label={t("approval.newValue", { setting: label })}
                    value={draft[name] ?? ""}
                    onChange={(event) => {
                      onEdit(name, event.target.value);
                    }}
                  />
                ) : change === undefined ? (
                  <span className="font-sans text-ink-soft">{t("approval.same")}</span>
                ) : (
                  <ins className="font-semibold no-underline">{change.to}</ins>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
