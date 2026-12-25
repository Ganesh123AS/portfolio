import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { SessionAction } from "../approval-session";
import { RejectionForm } from "./rejection-form";

test("collects a reason and can be left again", async () => {
  const onAction = vi.fn<(action: SessionAction) => void>();
  renderOnSite(<RejectionForm reason="" hasProblem onAction={onAction} />);
  const field = screen.getByRole("textbox", { name: "Why do you reject this change?" });
  expect(field).toHaveFocus();
  expect(field).toHaveAttribute("aria-invalid", "true");
  await userEvent.type(field, "x");
  expect(onAction).toHaveBeenLastCalledWith({ kind: "write-reason", reason: "x" });
  await userEvent.click(screen.getByRole("button", { name: "Reject the change" }));
  expect(onAction).toHaveBeenLastCalledWith({ kind: "reject" });
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onAction).toHaveBeenLastCalledWith({ kind: "keep-waiting" });
});
