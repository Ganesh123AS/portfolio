import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { type ApprovalState, startApproval } from "@/core/approval/approval";

import type { SettingName } from "../approval-session";
import { ChangeTable } from "./change-table";

const current = { interestRate: "8.5", minimumDeposit: "10000", term: "12", withdrawalFee: "1.5" };
const onEdit = vi.fn<(field: SettingName, value: string) => void>();

test("can be edited and marks a changed value in words", async () => {
  renderOnSite(
    <ChangeTable
      approval={startApproval(current)}
      draft={{ ...current, term: "6" }}
      onEdit={onEdit}
    />,
  );
  const row = screen.getByRole("row", { name: /Shortest term/ });
  expect(within(row).getByText("Changed")).toBeVisible();
  expect(screen.getAllByText("Changed")).toHaveLength(1);
  await userEvent.type(within(row).getByRole("textbox"), "0");
  expect(onEdit).toHaveBeenCalledWith("term", "60");
});

test("shows the old and the new value side by side while a change is waiting", () => {
  const changes = [{ field: "interestRate", from: "8.5", to: "9" }];
  const waiting: ApprovalState = {
    ...startApproval(current),
    proposal: { by: "asha", changes },
  };
  renderOnSite(<ChangeTable approval={waiting} draft={current} onEdit={onEdit} />);
  const row = screen.getByRole("row", { name: /Interest rate/ });
  expect(within(row).getByRole("deletion")).toHaveTextContent("8.5");
  expect(within(row).getByRole("insertion")).toHaveTextContent("9");
  expect(screen.getAllByText("No change")).toHaveLength(3);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});
