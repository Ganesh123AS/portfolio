import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { OutputPanel } from "./output-panel";

test("shows the text and its size", () => {
  renderOnSite(<OutputPanel name="json" trip={{ ok: true, text: "[1]", value: [1] }} />);
  expect(screen.getByRole("heading", { name: "Text from JSON" })).toBeVisible();
  expect(screen.getByText("[1]")).toBeVisible();
  expect(screen.getByText("3 characters")).toBeVisible();
});

test("shows why nothing was written", () => {
  renderOnSite(
    <OutputPanel
      name="delite"
      trip={{ ok: false, step: "write", text: undefined, message: "Invalid time value" }}
    />,
  );
  expect(screen.getByText(/stopped while writing/)).toBeVisible();
  expect(screen.getByText("Invalid time value")).toBeVisible();
});
