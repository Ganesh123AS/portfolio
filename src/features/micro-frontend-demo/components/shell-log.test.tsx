import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ShellLog } from "./shell-log";

test("names the module in every event", () => {
  renderOnSite(
    <ShellLog
      entries={[
        { id: 2, module: "statement", event: "crashed" },
        { id: 1, module: "statement", event: "running" },
      ]}
    />,
  );
  expect(screen.getByRole("log")).toBeVisible();
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
    "Statement: crashed, and the error stayed inside the module",
    "Statement: loaded and running",
  ]);
});
