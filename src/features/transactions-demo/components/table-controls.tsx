import { Download } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { type TableView, transactionStatuses } from "@/core/transactions/transactions";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";

import { alwaysShown, type ColumnName, columnNames } from "../columns";

export interface TableControlsProps {
  readonly view: TableView;
  readonly columns: readonly ColumnName[];
  readonly onView: (change: Partial<TableView>) => void;
  readonly onColumns: (columns: readonly ColumnName[]) => void;
  readonly onExport: () => void;
}

export const TableControls = ({
  view,
  columns,
  onView,
  onColumns,
  onExport,
}: TableControlsProps): ReactElement => {
  const { t } = useTranslation("lab");

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-[2] space-y-2">
          <Label htmlFor="transfer-search">{t("transactions.table.search")}</Label>
          <Input
            id="transfer-search"
            type="search"
            autoComplete="off"
            value={view.search}
            onChange={(event) => {
              onView({ search: event.target.value });
            }}
          />
        </div>
        <div className="min-w-44 flex-1 space-y-2">
          <Label htmlFor="transfer-status">{t("transactions.table.status")}</Label>
          <NativeSelect
            id="transfer-status"
            value={view.status}
            onChange={(event) => {
              const status = transactionStatuses.find((item) => item === event.target.value);
              onView({ status: status ?? "all" });
            }}
          >
            <NativeSelectOption value="all">
              {t("transactions.table.allStatuses")}
            </NativeSelectOption>
            {transactionStatuses.map((status) => (
              <NativeSelectOption key={status} value={status}>
                {t(`transactions.statuses.${status}`)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Button variant="outline" onClick={onExport}>
          <Download aria-hidden="true" />
          {t("transactions.actions.export")}
        </Button>
      </div>
      <fieldset>
        <legend className="font-semibold">{t("transactions.table.columns")}</legend>
        <div className="flex flex-wrap gap-x-6">
          {columnNames
            .filter((name) => name !== alwaysShown)
            .map((name) => (
              <Label key={name} className="min-h-11 cursor-pointer font-normal">
                <Checkbox
                  checked={columns.includes(name)}
                  onCheckedChange={(isChecked) => {
                    onColumns(
                      columnNames.filter((item) =>
                        item === name ? isChecked === true : columns.includes(item),
                      ),
                    );
                  }}
                />
                {t(`transactions.columns.${name}`)}
              </Label>
            ))}
        </div>
      </fieldset>
    </div>
  );
};
