import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import {
  type ApprovalSession,
  firstSession,
  type SessionAction,
  updateSession,
} from "../approval-session";
import { DecisionBar } from "./decision-bar";

const onAction = vi.fn<(action: SessionAction) => void>();
const steps: readonly SessionAction[] = [
  { kind: "edit", field: "term", value: "6" },
  { kind: "propose" },
];
const waiting: ApprovalSession = steps.reduce(updateSession, firstSession);
const listButtons = (): (string | null)[] =>
  screen.getAllByRole("button").map((button) => button.textContent);

test("offers only what is possible now", () => {
  renderOnSite(<DecisionBar session={firstSession} onAction={onAction} />);
  expect(listButtons()).toEqual(["Send for approval"]);
});

test("only the person who proposed can withdraw", () => {
  const { unmount } = renderOnSite(<DecisionBar session={waiting} onAction={onAction} />);
  expect(listButtons()).toEqual(["Approve", "Reject", "Withdraw"]);
  expect(screen.getByText("Asha proposed this. Another person has to decide.")).toBeVisible();
  unmount();
  renderOnSite(<DecisionBar session={{ ...waiting, person: "bikash" }} onAction={onAction} />);
  expect(listButtons()).toEqual(["Approve", "Reject"]);
});

test("asks for a reason before it rejects", async () => {
  const { unmount } = renderOnSite(<DecisionBar session={waiting} onAction={onAction} />);
  await userEvent.click(screen.getByRole("button", { name: "Reject" }));
  expect(onAction).toHaveBeenLastCalledWith({ kind: "ask-reason" });
  unmount();
  renderOnSite(<DecisionBar session={{ ...waiting, isRejecting: true }} onAction={onAction} />);
  expect(screen.getByRole("textbox", { name: /Why do you reject/ })).toHaveFocus();
});
