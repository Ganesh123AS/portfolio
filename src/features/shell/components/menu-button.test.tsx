import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { MenuButton } from "./menu-button";

test("opens the drawer and can open it again after it closes", async () => {
  renderOnSite(<MenuButton />, { locale: "ne" });
  const button = screen.getByRole("button", { name: "मेनु खोल्नुहोस्" });
  await userEvent.click(button);
  expect(await screen.findByRole("dialog", { name: "मेनु" })).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => {
    expect(button).toHaveAttribute("aria-expanded", "false");
  });
  await userEvent.click(button);
  expect(await screen.findByRole("dialog", { name: "मेनु" })).toBeInTheDocument();
});
