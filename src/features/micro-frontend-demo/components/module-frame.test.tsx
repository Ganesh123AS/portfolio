import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { ShellAction } from "../shell-state";
import { ModuleFrame } from "./module-frame";

const onAction = vi.fn<(action: ShellAction) => void>();

test("reports when its module has loaded", async () => {
  renderOnSite(
    <ModuleFrame
      name="statement"
      state={{ status: "loading", attempt: 1, fault: undefined }}
      account="savings"
      onAction={onAction}
    />,
  );
  expect(screen.getByRole("region", { name: "Statement" })).toHaveAttribute("aria-busy", "true");
  await vi.waitFor(
    () => {
      expect(onAction).toHaveBeenCalledWith({
        kind: "report",
        module: "statement",
        attempt: 1,
        event: "running",
      });
    },
    { timeout: 5000 },
  );
});

test("a stopped module can be loaded again", async () => {
  renderOnSite(
    <ModuleFrame
      name="accounts"
      state={{ status: "crashed", attempt: 1, fault: "crash" }}
      account="savings"
      onAction={onAction}
    />,
  );
  expect(screen.getByText(/stopped with an error/)).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Load again" }));
  expect(onAction).toHaveBeenLastCalledWith({ kind: "load", module: "accounts" });
});
