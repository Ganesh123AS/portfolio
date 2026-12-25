import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { DemoPage } from "./demo-page";

test("labels the sample data, links to the source and resets the demo", async () => {
  renderOnSite(
    <DemoPage demo={{ slug: "kyc-form", name: "Sample demo", proves: "That it works." }}>
      <input aria-label="Name" />
    </DemoPage>,
  );
  expect(screen.getByRole("heading", { level: 1, name: "Sample demo" })).toBeVisible();
  expect(screen.getByText("Demo with sample data")).toBeVisible();
  expect(screen.getByRole("link", { name: "View source" })).toHaveAttribute(
    "href",
    expect.stringContaining("/src/features/kyc-demo"),
  );
  await userEvent.type(screen.getByRole("textbox"), "Sita");
  await userEvent.click(screen.getByRole("button", { name: "Reset the demo" }));
  expect(screen.getByRole("textbox")).toHaveValue("");
});
