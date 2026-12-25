import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { TableView } from "@/core/transactions/transactions";

import type { ColumnName } from "../columns";
import { TableControls } from "./table-controls";

test("changes the search, the filter and the columns", async () => {
  const onView = vi.fn<(change: Partial<TableView>) => void>();
  const onColumns = vi.fn<(columns: readonly ColumnName[]) => void>();
  const onExport = vi.fn<() => void>();
  renderOnSite(
    <TableControls
      view={{ column: "id", direction: "ascending", status: "all", search: "" }}
      columns={["id", "status", "sent"]}
      onView={onView}
      onColumns={onColumns}
      onExport={onExport}
    />,
  );
  await userEvent.type(screen.getByRole("searchbox"), "B");
  expect(onView).toHaveBeenLastCalledWith({ search: "B" });
  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Status" }), "Failed");
  expect(onView).toHaveBeenLastCalledWith({ status: "failed" });

  await userEvent.click(screen.getByRole("checkbox", { name: "Status" }));
  expect(onColumns).toHaveBeenLastCalledWith(["id", "sent"]);
  await userEvent.click(screen.getByRole("checkbox", { name: "Receiver" }));
  expect(onColumns).toHaveBeenLastCalledWith(["id", "status", "receiver", "sent"]);
  expect(screen.queryByRole("checkbox", { name: "Reference" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Download as CSV" }));
  expect(onExport).toHaveBeenCalledOnce();
});
