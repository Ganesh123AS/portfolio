import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { ApplicationAction } from "@/core/workflow/application-workflow";

import { WorkflowCard } from "./workflow-card";

test("offers both decisions in review and reports the chosen one", async () => {
  const onAction = vi.fn<(action: ApplicationAction) => void>();
  renderOnSite(<WorkflowCard step="review" onAction={onAction} />);
  expect(screen.getByText("Step 4 of 5")).toBeVisible();
  expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
    "Approve",
    "Reject",
  ]);
  await userEvent.click(screen.getByRole("button", { name: "Reject" }));
  expect(onAction).toHaveBeenCalledExactlyOnceWith("reject");
});

test("keeps keyboard focus on the card after a decision", async () => {
  renderOnSite(<WorkflowCard step="review" onAction={vi.fn<() => void>()} />);
  await userEvent.click(screen.getByRole("button", { name: "Reject" }));
  expect(screen.getByRole("button", { name: "Approve" })).toHaveFocus();
});

test("says that the data is only a sample", () => {
  renderOnSite(<WorkflowCard step="rejected" onAction={vi.fn<() => void>()} />);
  expect(screen.getByText("Rejected")).toBeVisible();
  expect(screen.getByText("Demo with sample data")).toBeVisible();
});
