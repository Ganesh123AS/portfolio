import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { MicroFrontendDemo } from "./micro-frontend-demo";

test("a crash leaves the other modules and their data alone", async () => {
  vi.spyOn(console, "error").mockReturnValue();
  renderOnSite(<MicroFrontendDemo />);
  await screen.findByText("3 of 3 modules running", undefined, { timeout: 5000 });
  await userEvent.click(screen.getByRole("button", { name: "Ask for a cheque book" }));
  const statement = within(screen.getByRole("region", { name: "Statement" }));
  await userEvent.click(statement.getByRole("button", { name: "Crash it" }));
  expect(statement.getByText("Crashed")).toBeVisible();
  expect(screen.getByText("2 of 3 modules running")).toBeVisible();
  expect(screen.getByText("Cheque book for the Savings account")).toBeVisible();

  await userEvent.click(statement.getByRole("button", { name: "Load again" }));
  await screen.findByText("3 of 3 modules running", undefined, { timeout: 5000 });
  expect(screen.getByText("Cheque book for the Savings account")).toBeVisible();
});
