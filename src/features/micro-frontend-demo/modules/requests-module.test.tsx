import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { RequestsModule } from "./requests-module";

test("collects requests for the chosen account", async () => {
  renderOnSite(<RequestsModule account="current" />);
  expect(screen.getByText("No requests yet.")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Ask for a cheque book" }));
  expect(screen.getByRole("listitem")).toHaveTextContent("Cheque book for the Current account");
});
