import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ThemeToggle } from "./theme-toggle";

test("starts dark and switches to light and back", async () => {
  renderOnSite(<ThemeToggle />);
  await userEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
  await userEvent.click(await screen.findByRole("button", { name: "Switch to dark theme" }));
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
});
