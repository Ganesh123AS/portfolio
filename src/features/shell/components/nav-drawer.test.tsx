import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { NavDrawer } from "./nav-drawer";

test("lists every page, marks the current one and closes after a choice", async () => {
  const onClose = vi.fn<() => void>();
  renderOnSite(<NavDrawer onClose={onClose} />, { path: "/games/snake" });
  const menu = within(screen.getByRole("dialog", { name: "Menu" }));
  expect(menu.getAllByRole("link").map((link) => link.textContent)).toEqual([
    "Home",
    "Work",
    "Lab",
    "Games",
    "Experience",
    "Skills",
    "Contact",
    "Download CV",
  ]);
  expect(menu.getByRole("link", { name: "Games" })).toHaveAttribute("aria-current", "page");

  await userEvent.click(menu.getByRole("link", { name: "Skills" }));
  expect(screen.getByTestId("path")).toHaveTextContent("/skills");
  await vi.waitFor(() => {
    expect(onClose).toHaveBeenCalledOnce();
  });
});
