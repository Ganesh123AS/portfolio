import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { transfers } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import type { SortColumn } from "@/core/transactions/transactions";

import { TransactionsTable } from "./transactions-table";

const onSort = vi.fn<(column: SortColumn) => void>();
const view = { column: "sent", direction: "ascending", status: "all", search: "" } as const;

test("shows the chosen columns and tells how they are sorted", async () => {
  renderOnSite(
    <TransactionsTable
      rows={transfers}
      columns={["id", "sent", "rate", "received"]}
      view={view}
      onSort={onSort}
    />,
  );
  expect(screen.getByRole("columnheader", { name: "Sent" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  expect(screen.getByRole("columnheader", { name: "Rate" })).not.toHaveAttribute("aria-sort");
  expect(screen.getByRole("row", { name: "HDB-1002 JPY 1,50,000 0.89 1,33,500" })).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Received (NPR)" }));
  expect(onSort).toHaveBeenCalledExactlyOnceWith("received");
});

test("writes amounts with Nepali digits", () => {
  renderOnSite(
    <TransactionsTable rows={transfers} columns={["sent"]} view={view} onSort={onSort} />,
    { locale: "ne" },
  );
  expect(screen.getByRole("cell", { name: "JPY १,५०,०००" })).toBeVisible();
});
